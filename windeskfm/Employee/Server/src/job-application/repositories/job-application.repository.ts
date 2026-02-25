import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { OgmService } from 'src/ogm/ogm.service';
import BaseModel from 'src/common/model/BaseModel';
import { Neo4jService } from 'sgnm-neo4j/dist';

@Injectable()
export class JobApplicationRepository extends BaseModel {
  protected readonly nodeLabels = ['Applicant', 'Application', 'ApprovalStage', 'VirtualUser', 'Document', 'StageFlow'];
  protected readonly modulePath = 'job-application';

  constructor(
    @Inject(forwardRef(() => Neo4jService))
    private readonly neo4jService: Neo4jService,
    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }

  async onApplicationBootstrap() {
    await this.initModel();
  }

  get applicantModel() {
    return this.getModel<any>('Applicant');
  }
  get applicationModel() {
    return this.getModel<any>('Application');
  }
  get stageModel() {
    return this.getModel<any>('ApprovalStage');
  }
  get reviewerModel() {
    return this.getModel<any>('VirtualUser');
  }
  get stageFlowModel() {
    return this.getModel<any>('StageFlow');
  }

  async createApplicationWithStages({
    applicationId,
    middleStages = [],
    firstStageName = 'ApplicationSubmitted',
    lastStageName = 'HRApproval',
  }: {
    applicationId: string;
    middleStages?: any[];
    firstStageName?: string;
    lastStageName?: string;
  }) {
    // Ensure application exists and set baseline fields for stage processing
    const appInfo = await this.neo4jService.read(
      `MATCH (a:Application {uid:$applicationId, isDeleted:false}) RETURN a.uid as applicationId, a.totalStages as totalStages`,
      { applicationId },
    );
    if (appInfo.records.length === 0) {
      throw new Error('Application not found');
    }
    const totalStages = (middleStages?.length || 0) + 2;
    await this.neo4jService.write(
      `MATCH (a:Application {uid:$applicationId}) SET a.totalStages = $totalStages, a.status = 'SUBMITTED', a.currentStage = 1, a.updatedAt = datetime()`,
      { applicationId, totalStages },
    );

    // Create first and last stage plus middle
    const stages = [
      { level: 1, name: firstStageName, input: null },
      ...middleStages.map((s, idx) => ({ level: idx + 2, name: s.name, input: s })),
      { level: totalStages, name: lastStageName, input: null },
    ];

    let prevStageId: string | null = null;
    for (const s of stages) {
      const createStageCypher = `
        MATCH (a:Application {uid: $applicationId, isDeleted: false})
        CREATE (st:ApprovalStage {
          uid: randomUUID(), level: $level, name: $name, description: $description,
          status: CASE WHEN $level = 1 THEN 'IN_PROGRESS' ELSE 'PENDING' END,
          requiredApprovals: coalesce($requiredApprovals,1), receivedApprovals: 0,
          requiresAllApprovals: coalesce($requiresAllApprovals,true), evaluationCriteria: coalesce($evaluationCriteria,[]),
          createdAt: datetime(), isDeleted: false, canDelete: true, canDisplay: true
        })
        MERGE (a)-[:HAS_STAGE {level: $level, createdAt: datetime(), isDeleted: false}]->(st)
        RETURN st.uid as stageId`;
      const params = {
        applicationId,
        level: s.level,
        name: s.name,
        description: s.input?.description || null,
        requiredApprovals: s.input?.requiredApprovals || 1,
        requiresAllApprovals: s.input?.requiresAllApprovals ?? true,
        evaluationCriteria: s.input?.evaluationCriteria || [],
      };
      const stageRes = await this.neo4jService.write(createStageCypher, params);
      const stageId = stageRes.records[0].get('stageId');

      if (s.input?.assignedReviewers?.length) {
        const reviewerIds = [];
        for (const reviewerData of s.input.assignedReviewers) {
          const reviewerId = await this.createVirtualUserFromUserData(reviewerData);
          reviewerIds.push(reviewerId);
        }

        const assignCypher = `
            UNWIND $reviewerIds as rid
            MATCH (st:ApprovalStage {uid: $stageId, isDeleted:false})
            MATCH (rv:VirtualUser {uid: rid, isDeleted:false})
            MERGE (rv)-[:ASSIGNED_TO_REVIEW {assignedAt: datetime(), isDeleted:false}]->(st)`;
        await this.neo4jService.write(assignCypher, { reviewerIds, stageId });
      }

      if (prevStageId) {
        await this.neo4jService.write(
          `MATCH (p:ApprovalStage {uid:$prev, isDeleted:false}), (c:ApprovalStage {uid:$curr, isDeleted:false})
           MERGE (p)-[:NEXT_STAGE {isDeleted:false}]->(c)`,
          { prev: prevStageId, curr: stageId },
        );
      }
      prevStageId = stageId;
    }

    return { uid: applicationId };
  }

  // StageFlow management
  async createStageFlow({ flow }: { flow: any }) {
    // Create StageFlow
    const res = await this.neo4jService.write(
      `CREATE (sf:StageFlow {
        uid: randomUUID(),
        name: $name,
        description: $description,
        version: coalesce($version, '1.0'),
        isActive: coalesce($isActive, true),
        isDefault: coalesce($isDefault, false),
        createdAt: datetime(),
        isDeleted: false,
        canDelete: true,
        canDisplay: true
      }) RETURN sf.uid as id`,
      {
        name: flow.name,
        description: flow.description || null,
        version: flow.version || '1.0',
        isActive: flow.isActive ?? true,
        isDefault: flow.isDefault ?? false,
      },
    );
    const stageFlowId = res.records[0].get('id');

    // Create first and last template stages and wire them
    const firstStageName = 'ApplicationSubmitted';
    const lastStageName = 'HRApproval';

    const firstRes = await this.neo4jService.write(
      `MATCH (sf:StageFlow {uid:$stageFlowId, isDeleted:false})
       CREATE (s1:ApprovalStage {
         uid: randomUUID(), level: 1, name: $firstStageName, description: null,
         status: 'PENDING',
         requiredApprovals: 1, receivedApprovals: 0,
         requiresAllApprovals: true, evaluationCriteria: [],
         isTemplate: true, createdAt: datetime(), isDeleted:false, canDelete:true, canDisplay:true
       })
       MERGE (sf)-[:HAS_STAGE {level: 1, createdAt: datetime(), isDeleted:false}]->(s1)
       RETURN s1.uid as firstId`,
      { stageFlowId, firstStageName },
    );
    const firstId = firstRes.records[0].get('firstId');

    const lastRes = await this.neo4jService.write(
      `MATCH (sf:StageFlow {uid:$stageFlowId, isDeleted:false})
       CREATE (s2:ApprovalStage {
         uid: randomUUID(), level: 2, name: $lastStageName, description: null,
         status: 'PENDING',
         requiredApprovals: 1, receivedApprovals: 0,
         requiresAllApprovals: true, evaluationCriteria: [],
         isTemplate: true, createdAt: datetime(), isDeleted:false, canDelete:true, canDisplay:true
       })
       MERGE (sf)-[:HAS_STAGE {level: 2, createdAt: datetime(), isDeleted:false}]->(s2)
       RETURN s2.uid as lastId`,
      { stageFlowId, lastStageName },
    );
    const lastId = lastRes.records[0].get('lastId');

    // Link first -> last
    await this.neo4jService.write(
      `MATCH (f:ApprovalStage {uid:$firstId, isDeleted:false}), (l:ApprovalStage {uid:$lastId, isDeleted:false})
       MERGE (f)-[:NEXT_STAGE {isDeleted:false}]->(l)`,
      { firstId, lastId },
    );

    return {
      uid: stageFlowId,
      name: flow.name,
      description: flow.description || null,
      version: flow.version || '1.0',
      isActive: flow.isActive ?? true,
      isDefault: flow.isDefault ?? false,
    };
  }

  async updateStageFlow({ stageFlowId, flow }: { stageFlowId: string; flow: any }) {
    const res = await this.neo4jService.write(
      `MATCH (sf:StageFlow {uid:$stageFlowId, isDeleted:false})
       SET sf.name = $name,
           sf.description = $description,
           sf.version = coalesce($version, sf.version),
           sf.isActive = coalesce($isActive, sf.isActive),
           sf.isDefault = coalesce($isDefault, sf.isDefault),
           sf.updatedAt = datetime()
       RETURN sf.uid as id`,
      {
        stageFlowId,
        name: flow.name,
        description: flow.description || null,
        version: flow.version,
        isActive: flow.isActive,
        isDefault: flow.isDefault,
      },
    );
    return { uid: res.records[0].get('id') };
  }

  async addStageToFlow({
    stageFlowId,
    afterStageId,
    stage,
  }: {
    stageFlowId: string;
    afterStageId: string;
    stage: any;
  }) {
    // Find afterStage level and its current next stage within the SAME flow
    const info = await this.neo4jService.read(
      `MATCH (sf:StageFlow {uid:$stageFlowId, isDeleted:false})-[:HAS_STAGE]->(after:ApprovalStage {uid:$afterStageId, isDeleted:false})
       OPTIONAL MATCH (after)-[r:NEXT_STAGE]->(next:ApprovalStage)
       WHERE r.isDeleted = false OR r.isDeleted IS NULL
       OPTIONAL MATCH (sf)-[:HAS_STAGE]->(next)
       RETURN after.level as afterLevel, next.uid as nextId`,
      { stageFlowId, afterStageId },
    );
    const afterLevel = info.records[0].get('afterLevel').toInt
      ? info.records[0].get('afterLevel').toInt()
      : info.records[0].get('afterLevel');
    const nextId = info.records[0].get('nextId');

    // Shift levels for stages after (only in this flow) and keep HAS_STAGE.level in sync
    await this.neo4jService.write(
      `MATCH (sf:StageFlow {uid:$stageFlowId})-[hs:HAS_STAGE]->(st:ApprovalStage {isTemplate:true})
       WHERE st.level > $afterLevel
       SET st.level = st.level + 1, hs.level = st.level`,
      { stageFlowId, afterLevel },
    );

    // Create new stage at afterLevel+1 and attach to this flow with HAS_STAGE.level
    const createRes = await this.neo4jService.write(
      `MATCH (sf:StageFlow {uid:$stageFlowId})
       CREATE (st:ApprovalStage {
          uid: randomUUID(), level: $level, name: $name, description: $description,
          status: 'PENDING',
          requiredApprovals: coalesce($requiredApprovals,1), receivedApprovals: 0,
          requiresAllApprovals: coalesce($requiresAllApprovals,true), evaluationCriteria: coalesce($evaluationCriteria,[]),
          isTemplate: true, createdAt: datetime(), isDeleted: false, canDelete: true, canDisplay: true
       })
       MERGE (sf)-[:HAS_STAGE {level: $level, createdAt: datetime(), isDeleted:false}]->(st)
       RETURN st.uid as stageId`,
      {
        stageFlowId,
        level: afterLevel + 1,
        name: stage.name,
        description: stage.description || null,
        requiredApprovals: stage.requiredApprovals || 1,
        requiresAllApprovals: stage.requiresAllApprovals ?? true,
        evaluationCriteria: stage.evaluationCriteria || [],
      },
    );
    const newStageId = createRes.records[0].get('stageId');

    if (stage.assignedReviewers?.length) {
      const reviewerIds = [];
      for (const reviewerData of stage.assignedReviewers) {
        const reviewerId = await this.createVirtualUserFromUserData(reviewerData);
        reviewerIds.push(reviewerId);
      }

      await this.neo4jService.write(
        `UNWIND $reviewerIds as rid
         MATCH (st:ApprovalStage {uid: $stageId, isDeleted:false})
         MATCH (rv:VirtualUser {uid: rid, isDeleted:false})
         MERGE (rv)-[:ASSIGNED_TO_REVIEW {assignedAt: datetime(), isDeleted:false}]->(st)`,
        { reviewerIds, stageId: newStageId },
      );
    }

    // Rewire NEXT_STAGE relations only inside the same flow
    await this.neo4jService.write(
      `MATCH (sf:StageFlow {uid:$stageFlowId, isDeleted:false})
       MATCH (sf)-[:HAS_STAGE]->(after:ApprovalStage {uid:$afterStageId, isDeleted:false})
       OPTIONAL MATCH (after)-[r:NEXT_STAGE]->(next:ApprovalStage)
       WHERE r.isDeleted = false OR r.isDeleted IS NULL
       OPTIONAL MATCH (sf)-[:HAS_STAGE]->(next)
       WITH sf, after, collect(r) as rs, next
       FOREACH (rel IN rs | SET rel.isDeleted = true)
       WITH sf, after, next
       MATCH (new:ApprovalStage {uid:$newStageId, isDeleted:false})
       MERGE (after)-[:NEXT_STAGE {isDeleted:false}]->(new)
       FOREACH (n IN CASE WHEN next IS NULL THEN [] ELSE [next] END |
         MERGE (new)-[:NEXT_STAGE {isDeleted:false}]->(n)
       )`,
      { stageFlowId, afterStageId, newStageId },
    );

    return { uid: newStageId };
  }

  async updateStageTemplate({ stageId, stage }: { stageId: string; stage: any }) {
    // Update the stage template properties
    const res = await this.neo4jService.write(
      `MATCH (st:ApprovalStage {uid:$stageId, isDeleted:false, isTemplate:true})
       SET st.name = $name,
           st.description = $description,
           st.requiredApprovals = $requiredApprovals,
           st.requiresAllApprovals = $requiresAllApprovals,
           st.evaluationCriteria = $evaluationCriteria,
           st.updatedAt = datetime()
       RETURN st.uid as id`,
      {
        stageId,
        name: stage.name,
        description: stage.description || null,
        requiredApprovals: stage.requiredApprovals || 1,
        requiresAllApprovals: stage.requiresAllApprovals ?? true,
        evaluationCriteria: stage.evaluationCriteria || [],
      },
    );

    if (res.records.length === 0) {
      throw new Error('Stage not found or is not a template');
    }

    return { uid: res.records[0].get('id') };
  }

  async removeStageFromFlow({ stageFlowId, stageId }: { stageFlowId: string; stageId: string }) {
    // First, check if this stage is first or last (ApplicationSubmitted or HRApproval)
    const stageInfo = await this.neo4jService.read(
      `MATCH (sf:StageFlow {uid:$stageFlowId, isDeleted:false})-[:HAS_STAGE]->(st:ApprovalStage {uid:$stageId, isDeleted:false})
       RETURN st.name as name, st.level as level`,
      { stageFlowId, stageId },
    );

    if (stageInfo.records.length === 0) {
      throw new Error('Stage not found in this flow');
    }

    const stageName = stageInfo.records[0].get('name');
    if (stageName === 'ApplicationSubmitted' || stageName === 'HRApproval') {
      throw new Error('Cannot delete first or last stage');
    }

    // Find previous and next stages
    const connectionsRes = await this.neo4jService.read(
      `MATCH (sf:StageFlow {uid:$stageFlowId, isDeleted:false})-[:HAS_STAGE]->(st:ApprovalStage {uid:$stageId, isDeleted:false})
       OPTIONAL MATCH (sf)-[:HAS_STAGE]->(prev:ApprovalStage {isDeleted:false})-[r1:NEXT_STAGE]->(st)
       WHERE r1.isDeleted = false OR r1.isDeleted IS NULL
       OPTIONAL MATCH (st)-[r2:NEXT_STAGE]->(next:ApprovalStage {isDeleted:false})<-[:HAS_STAGE]-(sf)
       WHERE r2.isDeleted = false OR r2.isDeleted IS NULL
       RETURN prev.uid as prevId, next.uid as nextId, st.level as stageLevel`,
      { stageFlowId, stageId },
    );

    const prevId = connectionsRes.records[0].get('prevId');
    const nextId = connectionsRes.records[0].get('nextId');
    const stageLevel = connectionsRes.records[0].get('stageLevel').toInt
      ? connectionsRes.records[0].get('stageLevel').toInt()
      : connectionsRes.records[0].get('stageLevel');

    // Soft delete the stage and its relationships
    await this.neo4jService.write(
      `MATCH (st:ApprovalStage {uid:$stageId})
       SET st.isDeleted = true, st.updatedAt = datetime()
       WITH st
       OPTIONAL MATCH (st)-[r1:NEXT_STAGE]->()
       OPTIONAL MATCH ()-[r2:NEXT_STAGE]->(st)
       OPTIONAL MATCH ()-[r3:HAS_STAGE]->(st)
       OPTIONAL MATCH ()-[r4:ASSIGNED_TO_REVIEW]->(st)
       SET r1.isDeleted = true, r2.isDeleted = true, r3.isDeleted = true, r4.isDeleted = true`,
      { stageId },
    );

    // Connect previous stage to next stage if both exist
    if (prevId && nextId) {
      await this.neo4jService.write(
        `MATCH (prev:ApprovalStage {uid:$prevId, isDeleted:false})
         MATCH (next:ApprovalStage {uid:$nextId, isDeleted:false})
         MERGE (prev)-[:NEXT_STAGE {isDeleted:false}]->(next)`,
        { prevId, nextId },
      );
    }

    // Shift levels down for stages after this one in the same flow
    await this.neo4jService.write(
      `MATCH (sf:StageFlow {uid:$stageFlowId})-[hs:HAS_STAGE]->(st:ApprovalStage {isTemplate:true})
       WHERE st.level > $stageLevel AND st.isDeleted = false
       SET st.level = st.level - 1, hs.level = st.level`,
      { stageFlowId, stageLevel },
    );

    return true;
  }

  async getStageFlows() {
    const res = await this.neo4jService.read(
      `MATCH (sf:StageFlow {isDeleted:false}) RETURN sf ORDER BY sf.createdAt DESC`,
      {},
    );
    return res.records.map((r) => r.get('sf').properties);
  }

  async getStageFlowStages(stageFlowId: string) {
    const res = await this.neo4jService.read(
      `MATCH (:StageFlow {uid:$stageFlowId, isDeleted:false})-[:HAS_STAGE]->(st:ApprovalStage {isDeleted:false})
       RETURN st ORDER BY st.level ASC`,
      { stageFlowId },
    );
    return res.records.map((r) => r.get('st').properties);
  }

  async createApplicationWithStageFlow({ applicationId, stageFlowId }: { applicationId: string; stageFlowId: string }) {
    // Read template stages in order
    const stagesRes = await this.neo4jService.read(
      `MATCH (sf:StageFlow {uid:$stageFlowId, isDeleted:false})-[:HAS_STAGE]->(tpl:ApprovalStage {isDeleted:false})
       RETURN tpl ORDER BY tpl.level ASC`,
      { stageFlowId },
    );

    const templateStages = stagesRes.records.map((r) => r.get('tpl').properties);
    if (templateStages.length === 0) return { uid: applicationId };

    // Update application totals
    await this.neo4jService.write(
      `MATCH (a:Application {uid:$applicationId, isDeleted:false})
       SET a.totalStages = $total, a.status = 'SUBMITTED', a.currentStage = 1, a.updatedAt = datetime()
       MERGE (a)-[:USES_FLOW {assignedAt: datetime(), isDeleted:false}]->(:StageFlow {uid:$stageFlowId})`,
      { applicationId, total: templateStages.length, stageFlowId },
    );

    // Create instance stages and link
    let previousId: string | null = null;
    let levelCounter = 1;
    for (const tpl of templateStages) {
      const createRes = await this.neo4jService.write(
        `MATCH (a:Application {uid:$applicationId, isDeleted:false})
         CREATE (st:ApprovalStage {
           uid: randomUUID(), level: $level, name: $name, description: $description,
           status: CASE WHEN $level = 1 THEN 'IN_PROGRESS' ELSE 'PENDING' END,
           requiredApprovals: coalesce($requiredApprovals,1), receivedApprovals: 0,
           requiresAllApprovals: coalesce($requiresAllApprovals,true), evaluationCriteria: coalesce($evaluationCriteria,[]),
           isTemplate: false, templateId: $templateId,
           createdAt: datetime(), isDeleted:false, canDelete:true, canDisplay:true
         })
         MERGE (a)-[:HAS_STAGE {level:$level, createdAt: datetime(), isDeleted:false}]->(st)
         RETURN st.uid as id`,
        {
          applicationId,
          level: levelCounter,
          name: tpl.name,
          description: tpl.description || null,
          requiredApprovals: tpl.requiredApprovals || 1,
          requiresAllApprovals: tpl.requiresAllApprovals ?? true,
          evaluationCriteria: tpl.evaluationCriteria || [],
          templateId: tpl.uid || tpl.id || null,
        },
      );
      const currentId = createRes.records[0].get('id');

      // Copy assigned reviewers from the template stage to the instance stage
      if (tpl.uid || tpl.id) {
        await this.neo4jService.write(
          `MATCH (tpl:ApprovalStage {uid:$templateUid, isDeleted:false})
           OPTIONAL MATCH (rv:VirtualUser)-[r:ASSIGNED_TO_REVIEW]->(tpl)
           WITH rv, r
           WHERE rv IS NOT NULL AND coalesce(r.isDeleted,false) = false
           MATCH (inst:ApprovalStage {uid:$instanceUid, isDeleted:false})
           MERGE (rv)-[rel:ASSIGNED_TO_REVIEW]->(inst)
           ON CREATE SET rel.assignedAt = coalesce(r.assignedAt, datetime()), rel.isDeleted = false
           ON MATCH SET rel.isDeleted = false, rel.assignedAt = coalesce(rel.assignedAt, r.assignedAt, datetime())`,
          { templateUid: tpl.uid || tpl.id, instanceUid: currentId },
        );
      }

      if (previousId) {
        await this.neo4jService.write(
          `MATCH (p:ApprovalStage {uid:$prev, isDeleted:false}), (c:ApprovalStage {uid:$curr, isDeleted:false})
           MERGE (p)-[:NEXT_STAGE {isDeleted:false}]->(c)`,
          { prev: previousId, curr: currentId },
        );
      }
      previousId = currentId;
      levelCounter += 1;
    }

    return { uid: applicationId };
  }

  async approveStage({ stageId, reviewerId, decision, comments, score }) {
    const safeComments = comments ?? null;
    const safeScore = score ? score : 0;
    // Create REVIEWED edge
    await this.neo4jService.write(
      `MATCH (rv:VirtualUser {referenceId:$reviewerId, isDeleted:false}), (st:ApprovalStage {uid:$stageId, isDeleted:false})
       MERGE (rv)-[:REVIEWED {decision:$decision, reviewedAt: datetime(), comments:$safeComments, score:$safeScore, isDeleted:false}]->(st)`,
      { reviewerId, stageId, decision, safeComments, safeScore },
    );

    if (decision === 'REJECTED') {
      const res = await this.neo4jService.write(
        `MATCH (st:ApprovalStage {uid:$stageId, isDeleted:false})<-[:HAS_STAGE]-(a:Application)
         SET st.status = 'COMPLETED', st.updatedAt = datetime(), a.status = 'REJECTED', a.updatedAt = datetime()
         RETURN a.uid as applicationId`,
        { stageId },
      );
      return { rejected: true, applicationId: res.records[0]?.get('applicationId') };
    }

    // APPROVED path: move to next stage immediately per business rule
    const res = await this.neo4jService.write(
      `MATCH (st:ApprovalStage {uid:$stageId, isDeleted:false})
       OPTIONAL MATCH (st)-[r:NEXT_STAGE]->(ns:ApprovalStage)
       WHERE (r.isDeleted = false OR r.isDeleted IS NULL) AND (ns.isDeleted = false OR ns.isDeleted IS NULL)
       MATCH (a:Application)-[:HAS_STAGE]->(st)
       SET st.status = 'COMPLETED', st.receivedApprovals = st.receivedApprovals + 1, st.updatedAt = datetime(),
           a.currentStage = CASE WHEN ns IS NULL THEN a.currentStage ELSE a.currentStage + 1 END,
           a.status = CASE WHEN ns IS NULL THEN 'APPROVED' ELSE a.status END,
           a.updatedAt = datetime()
       FOREACH (x IN CASE WHEN ns IS NULL THEN [] ELSE [1] END |
         SET ns.status = 'IN_PROGRESS', ns.updatedAt = datetime()
       )
       RETURN ns.uid as nextStageId, a.uid as applicationId`,
      { stageId },
    );
    return {
      rejected: false,
      nextStageId: res.records[0]?.get('nextStageId'),
      applicationId: res.records[0]?.get('applicationId'),
    };
  }

  async getApplicationStages(applicationId: string) {
    const result = await this.neo4jService.read(
      `MATCH (a:Application {uid:$applicationId, isDeleted:false})-[:HAS_STAGE]->(st:ApprovalStage)
       RETURN st ORDER BY st.level ASC`,
      { applicationId },
    );
    return result.records.map((r) => r.get('st').properties);
  }

  async getMyPendingStages(reviewerId: string) {
    const result = await this.neo4jService.read(
      `MATCH (rv:VirtualUser {referenceId:$reviewerId, isDeleted:false})
       MATCH (a:Application {isDeleted:false})-[:HAS_STAGE]->(st:ApprovalStage {isDeleted:false})
       OPTIONAL MATCH (rv)-[r1:ASSIGNED_TO_REVIEW {isDeleted:false}]->(st)
       OPTIONAL MATCH (tpl:ApprovalStage {uid: st.templateId, isDeleted:false})
       OPTIONAL MATCH (rv)-[r2:ASSIGNED_TO_REVIEW {isDeleted:false}]->(tpl)
       OPTIONAL MATCH (rv)-[rev:REVIEWED {isDeleted:false}]->(st)
       WITH rv, st, a,
            (r1 IS NOT NULL OR r2 IS NOT NULL) AS isAssigned,
            (rev IS NOT NULL) AS hasReviewed
       WHERE (isAssigned OR hasReviewed)
         AND (
           st.status = 'IN_PROGRESS' OR (
             toInteger(a.currentStage) = toInteger(a.totalStages) AND toInteger(st.level) = toInteger(a.currentStage)
           )
         )
       RETURN st{
         .*,
         level: toInteger(st.level),
         requiredApprovals: toInteger(st.requiredApprovals),
         receivedApprovals: toInteger(st.receivedApprovals),
         application: a{
           .*,
           currentStage: toInteger(a.currentStage),
           totalStages: toInteger(a.totalStages)
         }
       } AS st
       ORDER BY toInteger(st.level) ASC`,
      { reviewerId },
    );
    return result.records.map((r) => this.coerceIntegers(r.get('st')));
  }

  async addIntermediateStage({ applicationId, afterStageId, stage }) {
    // Find next stage and current level
    const info = await this.neo4jService.read(
      `MATCH (a:Application {uid:$applicationId, isDeleted:false})-[:HAS_STAGE]->(after:ApprovalStage {uid:$afterStageId, isDeleted:false})
       OPTIONAL MATCH (after)-[r:NEXT_STAGE]->(next:ApprovalStage)
       WHERE r.isDeleted = false OR r.isDeleted IS NULL
       RETURN after.level as afterLevel, next.uid as nextId`,
      { applicationId, afterStageId },
    );
    const afterLevel = info.records[0].get('afterLevel').toInt
      ? info.records[0].get('afterLevel').toInt()
      : info.records[0].get('afterLevel');
    const nextId = info.records[0].get('nextId');

    // Shift levels for stages after
    await this.neo4jService.write(
      `MATCH (:Application {uid:$applicationId})-[:HAS_STAGE]->(st:ApprovalStage)
       WHERE st.level > $afterLevel
       SET st.level = st.level + 1`,
      { applicationId, afterLevel },
    );

    // Create new stage at afterLevel+1
    const createRes = await this.neo4jService.write(
      `MATCH (a:Application {uid:$applicationId})
       CREATE (st:ApprovalStage {
          uid: randomUUID(), level: $level, name: $name, description: $description,
          status: 'PENDING',
          requiredApprovals: coalesce($requiredApprovals,1), receivedApprovals: 0,
          requiresAllApprovals: coalesce($requiresAllApprovals,true), evaluationCriteria: coalesce($evaluationCriteria,[]),
          createdAt: datetime(), isDeleted: false, canDelete: true, canDisplay: true
       })
       MERGE (a)-[:HAS_STAGE {level: $level, createdAt: datetime(), isDeleted:false}]->(st)
       RETURN st.uid as stageId`,
      {
        applicationId,
        level: afterLevel + 1,
        name: stage.name,
        description: stage.description || null,
        requiredApprovals: stage.requiredApprovals || 1,
        requiresAllApprovals: stage.requiresAllApprovals ?? true,
        evaluationCriteria: stage.evaluationCriteria || [],
      },
    );
    const newStageId = createRes.records[0].get('stageId');

    if (stage.assignedReviewers?.length) {
      const reviewerIds = [];
      for (const reviewerData of stage.assignedReviewers) {
        const reviewerId = await this.createVirtualUserFromUserData(reviewerData);
        reviewerIds.push(reviewerId);
      }

      await this.neo4jService.write(
        `UNWIND $reviewerIds as rid
         MATCH (st:ApprovalStage {uid: $stageId, isDeleted:false})
         MATCH (rv:VirtualUser {uid: rid, isDeleted:false})
         MERGE (rv)-[:ASSIGNED_TO_REVIEW {assignedAt: datetime(), isDeleted:false}]->(st)`,
        { reviewerIds, stageId: newStageId },
      );
    }

    // Rewire NEXT_STAGE relations
    await this.neo4jService.write(
      `MATCH (after:ApprovalStage {uid:$afterStageId})
       OPTIONAL MATCH (after)-[r:NEXT_STAGE]->(next:ApprovalStage)
       WHERE r.isDeleted = false OR r.isDeleted IS NULL
       MATCH (new:ApprovalStage {uid:$newStageId})
       FOREACH (rel IN CASE WHEN r IS NULL THEN [] ELSE [r] END | SET rel.isDeleted = true)
       MERGE (after)-[:NEXT_STAGE {isDeleted:false}]->(new)
       FOREACH (x IN CASE WHEN next IS NULL THEN [] ELSE [1] END |
         MERGE (new)-[:NEXT_STAGE {isDeleted:false}]->(next)
       )`,
      { afterStageId, newStageId },
    );

    // Increment application totalStages
    await this.neo4jService.write(
      `MATCH (a:Application {uid:$applicationId}) SET a.totalStages = a.totalStages + 1, a.updatedAt = datetime()`,
      { applicationId },
    );

    return { uid: newStageId };
  }

  async createVirtualUserFromUserData(userData: any) {
    // Check if virtual user already exists
    const existing = await this.neo4jService.read(
      `MATCH (r:VirtualUser {referenceId: $referenceId, isDeleted: false}) RETURN r.uid as virtualUserId`,
      { referenceId: userData.referenceId },
    );

    if (existing.records.length > 0) {
      return existing.records[0].get('virtualUserId');
    }

    // Create new virtual user
    const result = await this.neo4jService.write(
      `CREATE (r:VirtualUser {
        uid: $uid,
        referenceId: $referenceId,
        firstName: $firstName,
        lastName: $lastName,
        email: $email,
        role: $role,
        department: $department,
        createdAt: datetime(),
        isDeleted: $isDeleted,
        canDelete: true,
        canDisplay: true
      })
      RETURN r.uid as virtualUserId`,
      {
        uid: userData.uid || userData.referenceId,
        referenceId: userData.referenceId || userData.uid,
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        role: userData.role || '',
        department: userData.department || '',
        isDeleted: userData.isDeleted,
      },
    );

    return result.records[0].get('virtualUserId');
  }

  async assignReviewersToStage({ stageId, reviewers }) {
    const reviewerIds = [];

    // Create reviewer nodes for each user data
    for (const reviewerData of reviewers) {
      const reviewerId = await this.createVirtualUserFromUserData(reviewerData);
      reviewerIds.push(reviewerId);
    }

    // Assign reviewers to stage
    if (reviewerIds.length > 0) {
      await this.neo4jService.write(
        `UNWIND $reviewerIds as rid
         MATCH (st:ApprovalStage {uid:$stageId, isDeleted:false})
         MATCH (rv:VirtualUser {uid: rid, isDeleted:false})
         MERGE (rv)-[:ASSIGNED_TO_REVIEW {assignedAt: datetime(), isDeleted:false}]->(st)`,
        { reviewerIds, stageId },
      );
    }

    return { uid: stageId };
  }

  async removeReviewerFromStage({ stageId, reviewerId }) {
    console.log('Removing reviewer from stage:', stageId, reviewerId);
    // Remove ALL connections between this reviewer and stage (hard delete)
    await this.neo4jService.write(
      `MATCH (rv:VirtualUser)-[r:ASSIGNED_TO_REVIEW]->(st:ApprovalStage {uid:$stageId, isDeleted:false})
       WHERE (rv.referenceId = $reviewerId OR rv.uid = $reviewerId) 
       AND rv.isDeleted = false
       DELETE r
       RETURN st.uid as stageId`,
      { stageId, reviewerId },
    );
    return { uid: stageId };
  }

  async updateStageReviewers({ stageId, reviewers }) {
    // Build (or fetch) reviewer node ids from payload
    const reviewerIds: string[] = [];
    for (const reviewerData of reviewers) {
      const reviewerId = await this.createVirtualUserFromUserData(reviewerData);
      reviewerIds.push(reviewerId);
    }

    // 1) First, DELETE ALL existing connections for this stage (hard delete)
    // This ensures we start with a completely clean slate
    await this.neo4jService.write(
      `MATCH (rv:VirtualUser)-[r:ASSIGNED_TO_REVIEW]->(st:ApprovalStage {uid:$stageId, isDeleted:false})
       DELETE r`,
      { stageId },
    );

    // 2) Then, CREATE fresh connections only for incoming reviewers
    if (reviewerIds.length > 0) {
      await this.neo4jService.write(
        `UNWIND $reviewerIds as rid
         MATCH (st:ApprovalStage {uid:$stageId, isDeleted:false})
         MATCH (rv:VirtualUser {uid: rid, isDeleted:false})
         CREATE (rv)-[r:ASSIGNED_TO_REVIEW]->(st)
         SET r.isDeleted = false,
             r.assignedAt = datetime()`,
        { stageId, reviewerIds },
      );
    }

    return { uid: stageId };
  }

  async getApplicationStageHistory(applicationId: string) {
    const result = await this.neo4jService.read(
      `MATCH (a:Application {uid:$applicationId, isDeleted:false})-[:HAS_STAGE]->(st:ApprovalStage {isDeleted:false})
       OPTIONAL MATCH (rv:VirtualUser)-[rev:REVIEWED {isDeleted:false}]->(st)
       OPTIONAL MATCH (ap:Applicant)-[:SUBMITTED_APPLICATION]->(a)
       OPTIONAL MATCH (a)-[:ATTACHEDDOCUMENTS]->(doc:Document)
       WITH a, st,
            collect(DISTINCT {
              stageUid: st.uid,
              reviewer: rv{ .*, referenceId: rv.referenceId },
              decision: rev.decision,
              reviewedAt: rev.reviewedAt,
              comments: rev.comments,
              score: rev.score
            }) AS reviews,
            ap,
            collect(DISTINCT doc{ .*, fileSize: toInteger(doc.fileSize) }) AS documents
       RETURN st{
         .*,
         level: toInteger(st.level),
         requiredApprovals: toInteger(st.requiredApprovals),
         receivedApprovals: toInteger(st.receivedApprovals),
         reviews: reviews,
         application: a{
           .*,
           currentStage: toInteger(a.currentStage),
           totalStages: toInteger(a.totalStages),
           applicant: ap{ .* },
           documents: documents
         }
       } AS stage
       ORDER BY toInteger(st.level) ASC`,
      { applicationId },
    );
    return result.records.map((r) => this.coerceIntegers(r.get('stage')));
  }

  async deleteApplication(applicationId: string) {
    if (!applicationId) {
      throw new Error('Application ID is required');
    }

    const result = await this.neo4jService.write(
      `MATCH (a:Application {uid: $applicationId})
       WHERE a.isDeleted = false OR a.isDeleted IS NULL
       SET a.isDeleted = true, a.updatedAt = datetime()
       RETURN a.uid as deletedUid`,
      { applicationId },
    );

    if (result.records.length === 0) {
      throw new Error('Application not found or already deleted');
    }

    return true;
  }

  private coerceIntegers(value: any): any {
    if (value === null || value === undefined) return value;
    if (Array.isArray(value)) return value.map((v) => this.coerceIntegers(v));
    if (typeof value === 'object') {
      // Neo4j Integer check: has toNumber function
      if (typeof (value as any).toNumber === 'function') {
        try {
          return (value as any).toNumber();
        } catch (_) {
          return Number(value as any);
        }
      }
      const out: any = {};
      for (const key of Object.keys(value)) {
        out[key] = this.coerceIntegers((value as any)[key]);
      }
      return out;
    }
    return value;
  }
}
