import { Injectable } from '@nestjs/common';
import { CreateJobApplicationDto } from '../dto/create-job-application.dto';
import { UpdateJobApplicationDto } from '../dto/update-job-application.dto';

/**
 * Service responsible for transforming DTOs to GraphQL input formats
 * Handles all mapping logic for job application data
 */
@Injectable()
export class JobApplicationMapperService {
  /**
   * Format current date/time as LocalDateTime string (without timezone)
   */
  formatLocalDateTime(): string {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    return `${y}-${m}-${d}T${hh}:${mm}:${ss}`;
  }

  /**
   * Ensure enum value or return fallback
   */
  ensureEnum(value?: string, fallback = ''): string {
    return value && value.length > 0 ? value : fallback;
  }

  /**
   * Convert site object to compact format (only name, key, id)
   */
  toCompactSite(value: any): any {
    if (!value) return undefined;
    if (typeof value === 'string') return value;
    if (typeof value === 'object') {
      const { name, key, id } = value as any;
      if (name || key || id) return { name, key, id };
    }
    return undefined;
  }

  /**
   * Map language objects to JSON strings for GraphQL
   */
  mapLanguagesToStrings(languages?: any[]): string[] {
    if (!Array.isArray(languages)) return [];
    return languages.map((l) => JSON.stringify({ language: l.language, level: l.level }));
  }

  /**
   * Map reference objects to JSON strings for GraphQL
   */
  mapReferencesToStrings(references?: any[]): string[] {
    if (!Array.isArray(references)) return [];
    return references.map((r) => JSON.stringify({ name: r.name, profession: r.profession, phone: r.phone }));
  }

  /**
   * Build applicant input array for GraphQL createApplicants mutation
   */
  buildApplicantInput(dto: CreateJobApplicationDto): any[] {
    const nowLocal = this.formatLocalDateTime();

    return [
      {
        firstName: dto.firstName,
        lastName: dto.lastName,
        tcNumber: dto.tcNumber,
        email: dto.email,
        phone: dto.phone,
        birthDate: dto.birthDate,
        gender: dto.gender,
        maritalStatus: dto.maritalStatus,
        residenceAddress: dto.residenceAddress,
        isDeleted: false,
        createdAt: nowLocal,
        birthPlace: dto.birthPlace || '',
        profession: dto.profession || '',
        preferredWorkLocation: dto.preferredWorkLocation || '',
        educationLevel: this.ensureEnum(dto.educationLevel, 'HIGH_SCHOOL'),
        militaryStatus: this.ensureEnum(dto.militaryStatus, 'COMPLETED'),
        numberOfChildren: dto.numberOfChildren ?? 0,
        retirementStatus: dto.retirementStatus || null,
        hasPhysicalDisability: dto.hasPhysicalDisability ?? false,
        hasCriminalRecord: dto.hasCriminalRecord ?? false,
        currentlyWorking: dto.currentlyWorking ?? false,
        iskurRegistrationNumber: dto.iskurRegistrationNumber || null,
        computerSkillLevel: dto.computerSkillLevel || null,
        graduationYear: dto.graduationYear || null,
        graduationPlace: dto.graduationPlace || null,
        schoolNameAndDepartment: dto.schoolNameAndDepartment || null,
        additionalEducations: dto.additionalEducations ? JSON.stringify(dto.additionalEducations) : null,
        workExperience: dto.workExperience ? JSON.stringify(dto.workExperience) : null,
        militaryExemptionReason: dto.militaryExemptionReason || null,
        hasAcceptedDeclaration: dto.hasAcceptedDeclaration ?? false,
        cvType: dto.cvType || null,
        languages: this.mapLanguagesToStrings(dto.languages),
        certifications: Array.isArray(dto.certifications) ? dto.certifications : [],
        references: this.mapReferencesToStrings(dto.references),
        skills: Array.isArray(dto.skills) ? dto.skills : [],
        applications: {
          create: [
            {
              node: {
                status: 'DRAFT',
                applicationNumber: `${Date.now()}`,
                createdAt: nowLocal,
                targetPosition: dto.targetPosition || null,
                targetDepartment: dto.targetDepartment || null,
                targetWorkLocation: (() => {
                  const compact = this.toCompactSite(dto.targetWorkLocation);
                  return typeof compact === 'object' ? JSON.stringify(compact) : compact || null;
                })(),
              },
            },
          ],
        },
      },
    ];
  }

  /**
   * Build update input for GraphQL updateApplications mutation
   */
  buildUpdateInput(dto: UpdateJobApplicationDto): any {
    const languagesStrings = this.mapLanguagesToStrings(dto.languages);
    const referencesStrings = this.mapReferencesToStrings(dto.references);

    return {
      ...(dto.targetPosition && { targetPosition: dto.targetPosition }),
      ...(dto.targetDepartment && { targetDepartment: dto.targetDepartment }),
      ...(dto.targetWorkLocation && {
        targetWorkLocation: (() => {
          const compact = this.toCompactSite(dto.targetWorkLocation);
          return typeof compact === 'object' ? JSON.stringify(compact) : compact;
        })(),
      }),
      ...(this.hasApplicantUpdates(dto)
        ? {
            applicant: {
              update: {
                node: {
                  ...(dto.firstName && { firstName: dto.firstName }),
                  ...(dto.lastName && { lastName: dto.lastName }),
                  ...(dto.tcNumber && { tcNumber: dto.tcNumber }),
                  ...(dto.email && { email: dto.email }),
                  ...(dto.phone && { phone: dto.phone }),
                  ...(dto.birthDate && { birthDate: dto.birthDate }),
                  ...(dto.birthPlace && { birthPlace: dto.birthPlace }),
                  ...(dto.gender && { gender: dto.gender }),
                  ...(dto.maritalStatus && { maritalStatus: dto.maritalStatus }),
                  ...(dto.numberOfChildren !== undefined && { numberOfChildren: dto.numberOfChildren }),
                  ...(dto.profession && { profession: dto.profession }),
                  ...(dto.residenceAddress && { residenceAddress: dto.residenceAddress }),
                  ...(dto.retirementStatus && { retirementStatus: dto.retirementStatus }),
                  ...(dto.hasCriminalRecord !== undefined && { hasCriminalRecord: dto.hasCriminalRecord }),
                  ...(dto.hasPhysicalDisability !== undefined && { hasPhysicalDisability: dto.hasPhysicalDisability }),
                  ...(dto.militaryStatus && { militaryStatus: dto.militaryStatus }),
                  ...(dto.militaryExemptionReason && { militaryExemptionReason: dto.militaryExemptionReason }),
                  ...(dto.iskurRegistrationNumber && { iskurRegistrationNumber: dto.iskurRegistrationNumber }),
                  ...(dto.educationLevel && { educationLevel: dto.educationLevel }),
                  ...(dto.graduationYear && { graduationYear: dto.graduationYear }),
                  ...(dto.graduationPlace && { graduationPlace: dto.graduationPlace }),
                  ...(dto.schoolNameAndDepartment && { schoolNameAndDepartment: dto.schoolNameAndDepartment }),
                  ...(dto.additionalEducations && { additionalEducations: JSON.stringify(dto.additionalEducations) }),
                  ...(dto.preferredWorkLocation && { preferredWorkLocation: dto.preferredWorkLocation }),
                  ...(dto.computerSkillLevel && { computerSkillLevel: dto.computerSkillLevel }),
                  ...(dto.currentlyWorking !== undefined && { currentlyWorking: dto.currentlyWorking }),
                  ...(dto.workExperience && { workExperience: JSON.stringify(dto.workExperience) }),
                  ...(dto.hasAcceptedDeclaration !== undefined && {
                    hasAcceptedDeclaration: dto.hasAcceptedDeclaration,
                  }),
                  ...(dto.cvType && { cvType: dto.cvType }),
                  ...(languagesStrings.length > 0 && { languages: languagesStrings }),
                  ...(dto.skills && { skills: dto.skills }),
                  ...(dto.certifications && { certifications: dto.certifications }),
                  ...(referencesStrings.length > 0 && { references: referencesStrings }),
                },
              },
            },
          }
        : undefined),
    };
  }

  /**
   * Check if DTO has any applicant-level updates
   */
  private hasApplicantUpdates(dto: UpdateJobApplicationDto): boolean {
    return !!(
      dto.firstName ||
      dto.lastName ||
      dto.email ||
      dto.phone ||
      dto.birthDate ||
      dto.birthPlace ||
      dto.residenceAddress ||
      dto.profession ||
      dto.gender ||
      dto.maritalStatus ||
      dto.numberOfChildren !== undefined ||
      dto.retirementStatus ||
      dto.hasCriminalRecord !== undefined ||
      dto.hasPhysicalDisability !== undefined ||
      dto.militaryStatus ||
      dto.militaryExemptionReason ||
      dto.iskurRegistrationNumber ||
      dto.educationLevel ||
      dto.graduationYear ||
      dto.graduationPlace ||
      dto.schoolNameAndDepartment ||
      dto.additionalEducations ||
      dto.preferredWorkLocation ||
      dto.computerSkillLevel ||
      dto.currentlyWorking !== undefined ||
      dto.workExperience ||
      dto.hasAcceptedDeclaration !== undefined ||
      dto.cvType ||
      dto.languages?.length ||
      dto.skills?.length ||
      dto.certifications?.length ||
      dto.references?.length
    );
  }
}
