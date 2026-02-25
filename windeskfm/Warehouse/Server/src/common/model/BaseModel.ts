import { Model, OGM } from '@neo4j/graphql-ogm';
import { OgmService } from 'src/ogm/ogm.service';
import { Inject } from '@nestjs/common';
import { RequestContext } from 'nestjs-request-context';
import { jwtDecode } from 'jwt-decode';
export default abstract class BaseModel {
  /**
   *  Abstracts to be implemented by SubModels
   *  ***REQUIRED***
   */
  protected abstract onApplicationBootstrap(): void;
  protected abstract readonly modulePath: string;
  protected abstract readonly typeName: string[];
  protected models: { [key: string]: any } = {};
  protected ogm: OGM;

  constructor(
    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {}

  async initModel() {
    try {
      this.ogm = this.ogmService.OGM;
      this.typeName.map((modelLabel) => {
        !this.models[modelLabel] && (this.models[modelLabel] = this.ogm.model(modelLabel));

      });
    } catch (e) {
      console.log(`OGM Initialization of ${this.modulePath} failed`);
      throw e;
    }
  }
  addRealmToNodeProps(input) {
    let token = null;

    if (RequestContext.currentContext.req.headers['authorization']) {
      const decoded = jwtDecode(RequestContext.currentContext.req.headers['authorization']) as { iss: string };
      token = decoded.iss.split('realms/');
      console.log('token', token[1] || null);
    }

    const realm = token && token[1] ? token[1] : null;
    if (typeof input !== 'object') return input;
    const rootKeys = Object.keys(input);

    for (const val of rootKeys) {
      if (typeof input[val] !== 'object') continue;
      if (!input[val]) continue;

      const keys = Object.keys(input[val]);

      if (keys.includes('connectOrCreate') || keys.includes('create')) {
        let theKey = keys.includes('create') ? 'create' : 'connectOrCreate';
        theKey = keys.includes('onCreate') ? 'onCreate' : theKey;
        console.log('***', input[val]);
        if (!input[val]) continue;

        if (theKey !== 'connectOrCreate') {
          if (!input[val][theKey]?.node) continue;
          input[val] = {
            ...input[val],
            [theKey]: {
              ...input[val][theKey],
              node: {
                realm: input[val][theKey]?.node.realm || realm,
                isDeleted: false,
                ...this.addRealmToNodeProps(input[val][theKey]?.node),
              },
            },
          };
        } else {
          if (!input[val][theKey]?.onCreate?.node) continue;
          input[val] = {
            ...input[val],
            [theKey]: {
              ...input[val][theKey],
              onCreate: {
                ...input[val][theKey]?.onCreate,
                node: {
                  realm: input[val][theKey]?.onCreate.node.realm || realm,
                  isDeleted: false,
                  ...this.addRealmToNodeProps(input[val][theKey]?.onCreate.node),
                },
              },
            },
          };
        }
      }
    }

    return { ...input, realm: input.realm || realm };
  }

  getModel<T>(nodeLabel: string): T {
    try {
      if (Object.keys(this.models).includes(nodeLabel)) {
        const baseModel = this.models[nodeLabel];
        return baseModel;
      }

      throw new Error('Requested model not found');
    } catch (e: unknown) {
      console.error(`Error in getModel for ${nodeLabel}:`, e);
      throw e;
    }
  }
}
