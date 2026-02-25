import { Inject, Injectable } from '@nestjs/common';
import { OgmService } from 'src/ogm/ogm.service';
import { HttpService } from '@nestjs/axios';
import {
  AssetInput,
  CreateWarehouseInput,
  StockThresholdInput,
  UpdateWarehouseInput,
  WarehouseOperationInput,
} from 'src/graphql/gql-types';
import { WarehouseModelClass } from '../models/warehouse.model';
import { ConfigService } from '@nestjs/config';
import { AlarmSettingService } from 'src/AlarmSetting/services/alarmSetting.service';

@Injectable()
export class WarehouseRepository extends WarehouseModelClass {
  constructor(
    @Inject(HttpService)
    protected readonly httpService: HttpService,

    private readonly configService: ConfigService,
    private readonly alarmService: AlarmSettingService,

    @Inject('OGM_SERVICE')
    protected readonly ogmService: OgmService,
  ) {
    super(ogmService);
  }

  async warehouseOperation(input: WarehouseOperationInput, headers) {
    try {
      switch (input.operationType) {
        case 'TRANSFER':
          await this.receiveOperation(input, headers);
          await this.dispatchOperation(input, headers);
          await this.operationRecording(input, headers);
          break;
        case 'IN':
          input.toWarehouseUid = input.warehouseUid;
          await this.receiveOperation(input, headers);
          await this.operationRecording(input, headers);
          if (input.deliveryReason === 'return_from_assignment') {
            if (!input.delivererReferenceId) {
              throw 'Deliverer Reference ID is required for return_from_assignment operations (IN)';
            }

            await this.recieveFromUser(input, headers);
          } else if (input.deliveryReason === 'LocationSetup') {
            if (!input.spaceKey) {
              throw 'Space Key is required for LocationSetup operations (IN)';
            }

            await this.recieveFromSpace(input, headers);
          }
          break;
        case 'OUT':
          input.fromWarehouseUid = input.warehouseUid;
          await this.dispatchOperation(input, headers);
          await this.operationRecording(input, headers);
          if (input.deliveryReason === 'assignment') {
            if (!input.deliveredByReferenceId) {
              throw 'DeliveredBy Reference ID is required for assignment operations (OUT)';
            }

            await this.dispatchToUser(input, headers);
          } else if (input.deliveryReason === 'LocationSetup') {
            if (!input.spaceKey) {
              throw 'Space Key is required for LocationSetup operations (OUT)';
            }

            await this.dispatchToSpace(input, headers);
          }
          break;
        default:
          throw {
            errors: {
              message: 'Invalid operation type',
              success: false,
              statusCode: 0,
            },
          };
      }
      return {
        success: true,
        message: `Warehouse operation '${input.operationType}' completed successfully`,
        operationType: input.operationType,
        warehouseUid:
          input.warehouseUid || input.fromWarehouseUid || input.toWarehouseUid,
        assetsProcessed: input.assets?.length || 0,
      };
    } catch (error) {
      console.error('Error ---> ', error);
      throw {
        errors: {
          message: error,
          success: false,
          statusCode: 0,
        },
      };
    }
  }

  async operationRecording(input: WarehouseOperationInput, headers) {
    try {
      await Promise.all(
        input.assets.map(async (asset) => {
          if (input.operationType === 'TRANSFER') {
            let data = {
              assetReferenceId: asset.assetKey,
              assetName: asset.assetName,
              warehouseUid: input.fromWarehouseUid,
            };
            try {
              await this.alarmService.checkStockThreshold(data);
            } catch (e) {
              console.log('err->', e);
            }
            data = {
              assetReferenceId: asset.assetKey,
              assetName: asset.assetName,
              warehouseUid: input.toWarehouseUid,
            };
            try {
              await this.alarmService.checkStockThreshold(data);
            } catch (e) {
              console.log('err->', e);
            }

            const resultOut = await this.WarehouseModel.update({
              where: {
                uid: input.fromWarehouseUid || '',
              },
              update: {
                WarehouseOperation: [
                  {
                    create: [
                      {
                        node: {
                          assetReferenceId: asset.assetKey,
                          assetType: asset?.assetType,
                          assetExpiredDate: asset?.expireDate || null,
                          assetLOT: asset?.LOT,
                          assetSerialNumber: asset?.serialNumber,
                          amount: asset?.quantity,
                          operationDate: input?.operationDate,
                          operationType: input?.operationType + '/OUT',

                          warehouseUid: input?.fromWarehouseUid,
                          fromWarehouseUid: input?.fromWarehouseUid,
                          toWarehouseUid: input?.toWarehouseUid,

                          deliveryReason: input?.deliveryReason,
                          documentNo: input?.documentNo,
                          deliveryNoteNo: input?.deliveryNoteNo,
                          purchaseRequestNo: input?.purchaseRequestNo,
                          inventoryCountSlipNo: input?.inventoryCountSlipNo,
                          delivererReferenceId: input?.delivererReferenceId,
                          deliveredByReferenceId: input?.deliveredByReferenceId,
                          supplierCompanyUID: input?.supplierCompanyUID,
                          scrapReason: input?.scrapReason,
                          description: input?.description,
                        },
                      },
                    ],
                  },
                ],
              },
              selectionSet: `
                {
                  warehouses {
                    WarehouseOperation {
                      uid
                    }
                  }
                }
              `,
            });

            const resultIn = await this.WarehouseModel.update({
              where: {
                uid: input.toWarehouseUid || '',
              },
              update: {
                WarehouseOperation: [
                  {
                    create: [
                      {
                        node: {
                          assetReferenceId: asset.assetKey,
                          assetType: asset?.assetType,
                          assetExpiredDate: asset?.expireDate || null,
                          assetLOT: asset?.LOT,
                          assetSerialNumber: asset?.serialNumber,
                          amount: asset?.quantity,
                          operationDate: input?.operationDate,
                          operationType: input?.operationType + '/IN',

                          warehouseUid: input?.toWarehouseUid,
                          toWarehouseUid: input?.toWarehouseUid,
                          fromWarehouseUid: input?.fromWarehouseUid,

                          deliveryReason: input?.deliveryReason,
                          documentNo: input?.documentNo,
                          deliveryNoteNo: input?.deliveryNoteNo,
                          purchaseRequestNo: input?.purchaseRequestNo,
                          inventoryCountSlipNo: input?.inventoryCountSlipNo,
                          delivererReferenceId: input?.delivererReferenceId,
                          deliveredByReferenceId: input?.deliveredByReferenceId,
                          supplierCompanyUID: input?.supplierCompanyUID,
                          scrapReason: input?.scrapReason,
                          description: input?.description,
                        },
                      },
                    ],
                  },
                ],
              },
              selectionSet: `
                {
                  warehouses {
                    WarehouseOperation {
                      uid
                    }
                  }
                }
              `,
            });
            if (input.documents && input.documents.length > 0) {
              if (
                resultOut.warehouses[0].WarehouseOperation &&
                resultOut.warehouses[0].WarehouseOperation.length > 0
              ) {
                for (const uploadedFile of input.documents) {
                  await this.WarehouseOperationModel.update({
                    where: {
                      uid: resultOut.warehouses[0].WarehouseOperation[0].uid,
                    },
                    update: {
                      Documents: [
                        {
                          create: [
                            {
                              node: {
                                url: uploadedFile.documentUrl,
                                name: uploadedFile.documentName,
                              },
                            },
                          ],
                        },
                      ],
                    },
                  });
                }
              }

              if (
                resultIn.warehouses[0].WarehouseOperation &&
                resultIn.warehouses[0].WarehouseOperation.length > 0
              ) {
                for (const uploadedFile of input.documents) {
                  await this.WarehouseOperationModel.update({
                    where: {
                      uid: resultIn.warehouses[0].WarehouseOperation[0].uid,
                    },
                    update: {
                      Documents: [
                        {
                          create: [
                            {
                              node: {
                                url: uploadedFile.documentUrl,
                                name: uploadedFile.documentName,
                              },
                            },
                          ],
                        },
                      ],
                    },
                  });
                }
              }
            }
          } else {
            const data = {
              assetReferenceId: asset.assetKey,
              assetName: asset.assetName,
              warehouseUid: input.warehouseUid,
            };
            try {
              await this.alarmService.checkStockThreshold(data);
            } catch (e) {
              console.log('err->', e);
            }
            const result = await this.WarehouseModel.update({
              where: {
                uid: input.warehouseUid || '',
              },
              update: {
                WarehouseOperation: [
                  {
                    create: [
                      {
                        node: {
                          assetReferenceId: asset.assetKey,
                          assetType: asset?.assetType,
                          assetExpiredDate: asset?.expireDate || null,
                          assetLOT: asset?.LOT,
                          assetSerialNumber: asset?.serialNumber,
                          amount: asset?.quantity,
                          operationDate: input?.operationDate,
                          operationType: input?.operationType,

                          spaceReferenceId: input?.spaceKey,

                          warehouseUid: input?.warehouseUid,

                          deliveryReason: input?.deliveryReason,
                          documentNo: input?.documentNo,
                          deliveryNoteNo: input?.deliveryNoteNo,
                          purchaseRequestNo: input?.purchaseRequestNo,
                          inventoryCountSlipNo: input?.inventoryCountSlipNo,
                          delivererReferenceId: input?.delivererReferenceId,
                          deliveredByReferenceId: input?.deliveredByReferenceId,
                          supplierCompanyUID: input?.supplierCompanyUID,
                          scrapReason: input?.scrapReason,
                          description: input?.description,
                        },
                      },
                    ],
                  },
                ],
              },
              selectionSet: `
                {
                  warehouses {
                    WarehouseOperation {
                      uid
                    }
                  }
                }
              `,
            });
            if (input.documents && input.documents.length > 0) {
              if (
                result.warehouses[0].WarehouseOperation &&
                result.warehouses[0].WarehouseOperation.length > 0
              ) {
                for (const uploadedFile of input.documents) {
                  await this.WarehouseOperationModel.update({
                    where: {
                      uid: result.warehouses[0].WarehouseOperation[0].uid,
                    },
                    update: {
                      Documents: [
                        {
                          create: [
                            {
                              node: {
                                url: uploadedFile.documentUrl,
                                name: uploadedFile.documentName,
                              },
                            },
                          ],
                        },
                      ],
                    },
                  });
                }
              }
            }
          }
        }),
      );
    } catch (err) {
      console.error('Error in operationRecording: ', err);
      throw err;
    }
  }

  async receiveOperation(input: WarehouseOperationInput, headers) {
    try {
      const checkWarehouse = await this.WarehouseModel.find({
        where: {
          uid: input.toWarehouseUid || '',
        },
        selectionSet: `{
                uid
               
          }
            `,
      });

      if (checkWarehouse.length === 0) {
        throw 'warehouse does not exist!';
      }
      await Promise.all(
        input.assets.map(async (asset) => {
          const isAssetExist = await this.WarehouseModel.find({
            where: {
              uid: input.toWarehouseUid || '',
            },
            selectionSet: `{
                uid
                Assets (where: { referenceId: "${asset.assetKey}", expireDate: "${asset.expireDate}" }) {
                  amount
                  referenceId
                  expireDate
                }
          }
            `,
          });
          console.log('isAssetExist', isAssetExist);
          if (isAssetExist[0]?.Assets?.length > 0) {
            await this.WarehouseModel.update({
              where: { uid: input.toWarehouseUid || '' },
              update: {
                Assets: [
                  {
                    where: {
                      node: {
                        referenceId: asset.assetKey || '',
                        expireDate: asset.expireDate,
                      },
                    },
                    update: {
                      node: {
                        amount:
                          Math.floor(isAssetExist[0].Assets[0].amount || 0) +
                          asset.quantity,
                        LOT: asset?.LOT,
                        serialNumber: asset?.serialNumber,
                        expireDate: asset?.expireDate,
                        type: asset?.assetType,
                      },
                    },
                  },
                ],
              },
            });
          } else {
            await this.WarehouseModel.update({
              where: { uid: input.toWarehouseUid || '' },
              update: {
                Assets: [
                  {
                    create: [
                      {
                        node: {
                          referenceId: asset.assetKey,
                          amount: asset?.quantity,
                          LOT: asset?.LOT,
                          serialNumber: asset?.serialNumber,
                          expireDate: asset?.expireDate,
                          type: asset?.assetType,
                        },
                      },
                    ],
                  },
                ],
              },
            });
          }
        }),
      );
    } catch (err) {
      console.error('Error in receiveOperation: ', err);
      throw err;
    }
  }

  async recieveFromSpace(input: WarehouseOperationInput, headers) {
    try {
      const isSpaceExist = await this.VirtualSpaceModel.find({
        where: {
          referenceId: input.spaceKey || '',
        },
      });
      console.log('isSpaceExist', isSpaceExist);
      if (isSpaceExist.length === 0) {
        await this.VirtualSpaceModel.create({
          input: [
            {
              referenceId: input.spaceKey,
            },
          ],
        });
      }
      await Promise.all(
        input.assets.map(async (asset) => {
          const isAssetExist = await this.VirtualSpaceModel.find({
            where: {
              referenceId: input.spaceKey || '',
            },
            selectionSet: `{
                referenceId
                Assets (where: { referenceId: "${asset.assetKey}", expireDate: "${asset.expireDate}" }) {
                  amount
                  referenceId
                  expireDate
                }
          }
            `,
          });
          console.log('isAssetExist', isAssetExist);
          if (isAssetExist[0]?.Assets?.length > 0) {
            await this.VirtualSpaceModel.update({
              where: { referenceId: input.spaceKey || '' },
              update: {
                Assets: [
                  {
                    where: {
                      node: {
                        referenceId: asset.assetKey || '',
                        expireDate: asset.expireDate,
                      },
                    },
                    update: {
                      node: {
                        amount:
                          Math.floor(isAssetExist[0].Assets[0].amount || 0) -
                          asset.quantity,
                        LOT: asset?.LOT,
                        serialNumber: asset?.serialNumber,
                        expireDate: asset?.expireDate,
                        type: asset?.assetType,
                      },
                    },
                  },
                ],
              },
            });
          } else {
            await this.VirtualSpaceModel.update({
              where: { referenceId: input.spaceKey || '' },
              update: {
                Assets: [
                  {
                    create: [
                      {
                        node: {
                          referenceId: input.spaceKey,
                          amount: 0 - asset?.quantity,
                          LOT: asset?.LOT,
                          serialNumber: asset?.serialNumber,
                          expireDate: asset?.expireDate,
                          type: asset?.assetType,
                        },
                      },
                    ],
                  },
                ],
              },
            });
          }
          await this.VirtualSpaceModel.update({
            where: {
              referenceId: input.spaceKey || '',
            },
            update: {
              WarehouseOperation: [
                {
                  create: [
                    {
                      node: {
                        assetReferenceId: asset.assetKey,
                        assetType: asset?.assetType,
                        assetExpiredDate: asset?.expireDate || null,
                        assetLOT: asset?.LOT,
                        assetSerialNumber: asset?.serialNumber,
                        amount: asset?.quantity,
                        operationDate: input?.operationDate,
                        operationType: 'SPACE/OUT',

                        warehouseUid: input?.warehouseUid,

                        deliveryReason: input?.deliveryReason,
                        documentNo: input?.documentNo,
                        deliveryNoteNo: input?.deliveryNoteNo,
                        purchaseRequestNo: input?.purchaseRequestNo,
                        inventoryCountSlipNo: input?.inventoryCountSlipNo,
                        delivererReferenceId: input?.delivererReferenceId,
                        deliveredByReferenceId: input?.deliveredByReferenceId,
                        supplierCompanyUID: input?.supplierCompanyUID,
                        scrapReason: input?.scrapReason,
                        description: input?.description,
                      },
                    },
                  ],
                },
              ],
            },
          });
        }),
      );
    } catch (err) {
      console.error('Error in receiveOperation: ', err);
      throw err;
    }
  }
  async recieveFromUser(input: WarehouseOperationInput, headers) {
    try {
      const { authorization } = headers;

      const isUserExist = await this.VirtualUserModel.find({
        where: {
          referenceId: input.delivererReferenceId || '',
        },
      });
      console.log('isUserExist', isUserExist);
      if (isUserExist.length === 0) {
        await this.VirtualUserModel.create({
          input: [
            {
              referenceId: input.delivererReferenceId,
            },
          ],
        });
      }
      // Sequential processing to avoid concurrent request issues
      for (const asset of input.assets) {
        let assetType = '';
        switch (asset.assetType) {
          case 'resource':
            assetType = 'resources';
            break;
          default:
            assetType = asset.assetType || '';
            break;
        }
        const response = await this.httpService.axiosRef.get(
          (await this.configService.get('ASSET_URL')) +
            `${assetType}/getByCode`,
          {
            headers: {
              authorization,
            },
            params: {
              key: asset.assetKey,
            },
          },
        );
        const assetId = response.data?.identity?.low;

        console.log('-----', input);
        if (asset.assetType === 'spare') {
          await this.httpService.axiosRef
            .post(
              (await this.configService.get('USER_URL')) +
                `inventory/materials/update`,
              {
                wareHouseType: 'user',
                wareHouseId: input.delivererReferenceId,
                deducted: [{ id: assetId, amount: asset.quantity }],
              },
              {
                headers: {
                  authorization,
                },
              },
            )
            .then((resp) => console.log('---******* ', resp));
        } else if (asset.assetType === 'resource') {
          await this.httpService.axiosRef.post(
            (await this.configService.get('USER_URL')) +
              `inventory/materials/update/for/resource`,
            {
              wareHouseType: 'user',
              wareHouseId: input.delivererReferenceId,
              deducted: [{ id: assetId, amount: asset.quantity }],
            },
            {
              headers: {
                authorization,
              },
            },
          );
        }

        const isAssetExist = await this.VirtualUserModel.find({
          where: {
            referenceId: input.delivererReferenceId || '',
          },
          selectionSet: `{
                referenceId
                Assets (where: { referenceId: "${asset.assetKey}", expireDate: "${asset.expireDate}" }) {
                  amount
                  referenceId
                  expireDate
                }
          }
            `,
        });
        console.log('isAssetExist', isAssetExist);
        if (isAssetExist[0]?.Assets?.length > 0) {
          await this.VirtualUserModel.update({
            where: { referenceId: input.delivererReferenceId || '' },
            update: {
              Assets: [
                {
                  where: {
                    node: {
                      referenceId: asset.assetKey || '',
                      expireDate: asset.expireDate,
                    },
                  },
                  update: {
                    node: {
                      amount:
                        Math.floor(isAssetExist[0].Assets[0].amount || 0) -
                        asset.quantity,
                      LOT: asset?.LOT,
                      serialNumber: asset?.serialNumber,
                      expireDate: asset?.expireDate,
                      type: asset?.assetType,
                    },
                  },
                },
              ],
            },
          });
        } else {
          await this.VirtualUserModel.update({
            where: { referenceId: input.delivererReferenceId || '' },
            update: {
              Assets: [
                {
                  create: [
                    {
                      node: {
                        referenceId: asset.assetKey,
                        amount: 0 - asset?.quantity,
                        LOT: asset?.LOT,
                        serialNumber: asset?.serialNumber,
                        expireDate: asset?.expireDate,
                        type: asset?.assetType,
                      },
                    },
                  ],
                },
              ],
            },
          });
        }
        await this.VirtualUserModel.update({
          where: {
            referenceId: input.delivererReferenceId || '',
          },
          update: {
            WarehouseOperation: [
              {
                create: [
                  {
                    node: {
                      assetReferenceId: asset.assetKey,
                      assetType: asset?.assetType,
                      assetExpiredDate: asset?.expireDate || null,
                      assetLOT: asset?.LOT,
                      assetSerialNumber: asset?.serialNumber,
                      amount: asset?.quantity,
                      operationDate: input?.operationDate,
                      operationType: 'USER/OUT',

                      warehouseUid: input?.warehouseUid,

                      deliveryReason: input?.deliveryReason,
                      documentNo: input?.documentNo,
                      deliveryNoteNo: input?.deliveryNoteNo,
                      purchaseRequestNo: input?.purchaseRequestNo,
                      inventoryCountSlipNo: input?.inventoryCountSlipNo,
                      delivererReferenceId: input?.delivererReferenceId,
                      deliveredByReferenceId: input?.deliveredByReferenceId,
                      supplierCompanyUID: input?.supplierCompanyUID,
                      scrapReason: input?.scrapReason,
                      description: input?.description,
                    },
                  },
                ],
              },
            ],
          },
        });
      }
    } catch (err) {
      console.error('Error in receiveOperation : ', err);
      throw err;
    }
  }

  async dispatchToSpace(input: WarehouseOperationInput, headers) {
    try {
      const isSpaceExist = await this.VirtualSpaceModel.find({
        where: {
          referenceId: input.spaceKey || '',
        },
      });
      if (isSpaceExist.length === 0) {
        await this.VirtualSpaceModel.create({
          input: [
            {
              referenceId: input.spaceKey,
            },
          ],
        });
      }
      await Promise.all(
        input.assets.map(async (asset) => {
          const isAssetExist = await this.VirtualSpaceModel.find({
            where: {
              referenceId: input.spaceKey || '',
            },
            selectionSet: `{
                referenceId
                Assets (where: { referenceId: "${asset.assetKey}", expireDate: "${asset.expireDate}" }) {
                  amount
                  referenceId
                  expireDate
                }
          }
            `,
          });
          console.log('isAssetExist', isAssetExist);
          if (isAssetExist[0]?.Assets?.length > 0) {
            await this.VirtualSpaceModel.update({
              where: { referenceId: input.spaceKey || '' },
              update: {
                Assets: [
                  {
                    where: {
                      node: {
                        referenceId: asset.assetKey || '',
                        expireDate: asset.expireDate,
                      },
                    },
                    update: {
                      node: {
                        amount:
                          Math.floor(isAssetExist[0].Assets[0].amount || 0) +
                          asset.quantity,
                        LOT: asset?.LOT,
                        serialNumber: asset?.serialNumber,
                        expireDate: asset?.expireDate,
                        type: asset?.assetType,
                      },
                    },
                  },
                ],
              },
            });
          } else {
            await this.VirtualSpaceModel.update({
              where: { referenceId: input.spaceKey || '' },
              update: {
                Assets: [
                  {
                    create: [
                      {
                        node: {
                          referenceId: input.spaceKey,
                          amount: asset?.quantity,
                          LOT: asset?.LOT,
                          serialNumber: asset?.serialNumber,
                          expireDate: asset?.expireDate,
                          type: asset?.assetType,
                        },
                      },
                    ],
                  },
                ],
              },
            });
          }
          await this.VirtualSpaceModel.update({
            where: {
              referenceId: input.spaceKey || '',
            },
            update: {
              WarehouseOperation: [
                {
                  create: [
                    {
                      node: {
                        assetReferenceId: asset.assetKey,
                        assetType: asset?.assetType,
                        assetExpiredDate: asset?.expireDate || null,
                        assetLOT: asset?.LOT,
                        assetSerialNumber: asset?.serialNumber,
                        amount: asset?.quantity,
                        operationDate: input?.operationDate,
                        operationType: 'SPACE/IN',

                        warehouseUid: input?.warehouseUid,

                        deliveryReason: input?.deliveryReason,
                        documentNo: input?.documentNo,
                        deliveryNoteNo: input?.deliveryNoteNo,
                        purchaseRequestNo: input?.purchaseRequestNo,
                        inventoryCountSlipNo: input?.inventoryCountSlipNo,
                        delivererReferenceId: input?.delivererReferenceId,
                        deliveredByReferenceId: input?.deliveredByReferenceId,
                        supplierCompanyUID: input?.supplierCompanyUID,
                        scrapReason: input?.scrapReason,
                        description: input?.description,
                      },
                    },
                  ],
                },
              ],
            },
          });
        }),
      );
    } catch (err) {
      console.error('Error in receiveOperation: ', err);
      throw err;
    }
  }
  async dispatchToUser(input: WarehouseOperationInput, headers) {
    try {
      const { authorization } = headers;

      const isUserExist = await this.VirtualUserModel.find({
        where: {
          referenceId: input.deliveredByReferenceId || '',
        },
      });
      if (isUserExist.length === 0) {
        await this.VirtualUserModel.create({
          input: [
            {
              referenceId: input.deliveredByReferenceId,
            },
          ],
        });
      }
      // Sequential processing to avoid concurrent request issues
      for (const asset of input.assets) {
        let assetType = '';
        switch (asset.assetType) {
          case 'resource':
            assetType = 'resources';
            break;
          default:
            assetType = asset.assetType || '';
            break;
        }
        const response = await this.httpService.axiosRef.get(
          (await this.configService.get('ASSET_URL')) +
            `${assetType}/getByCode`,
          {
            headers: {
              authorization,
            },
            params: {
              key: asset.assetKey,
            },
          },
        );
        const assetId = response.data?.identity?.low;

        if (asset.assetType === 'spare') {
          await this.httpService.axiosRef.post(
            (await this.configService.get('USER_URL')) +
              `inventory/materials/update`,
            {
              wareHouseType: 'user',
              wareHouseId: input.deliveredByReferenceId,
              add: [{ id: assetId, amount: asset.quantity }],
            },
            {
              headers: {
                authorization,
              },
            },
          );
        } else if (asset.assetType === 'resource') {
          await this.httpService.axiosRef.post(
            (await this.configService.get('USER_URL')) +
              `inventory/materials/update/for/resource`,
            {
              wareHouseType: 'user',
              wareHouseId: input.deliveredByReferenceId,
              add: [{ id: assetId, amount: asset.quantity }],
            },
            {
              headers: {
                authorization,
              },
            },
          );
        }

        const isAssetExist = await this.VirtualUserModel.find({
          where: {
            referenceId: input.deliveredByReferenceId || '',
          },
          selectionSet: `{
                referenceId
                Assets (where: { referenceId: "${asset.assetKey}", expireDate: "${asset.expireDate}" }) {
                  amount
                  referenceId
                  expireDate
                }
          }
            `,
        });
        console.log('isAssetExist', isAssetExist);
        if (isAssetExist[0]?.Assets?.length > 0) {
          await this.VirtualUserModel.update({
            where: { referenceId: input.deliveredByReferenceId || '' },
            update: {
              Assets: [
                {
                  where: {
                    node: {
                      referenceId: asset.assetKey || '',
                      expireDate: asset.expireDate,
                    },
                  },
                  update: {
                    node: {
                      amount:
                        Math.floor(isAssetExist[0].Assets[0].amount || 0) +
                        asset.quantity,
                      LOT: asset?.LOT,
                      serialNumber: asset?.serialNumber,
                      expireDate: asset?.expireDate,
                      type: asset?.assetType,
                    },
                  },
                },
              ],
            },
          });
        } else {
          await this.VirtualUserModel.update({
            where: { referenceId: input.deliveredByReferenceId || '' },
            update: {
              Assets: [
                {
                  create: [
                    {
                      node: {
                        referenceId: asset.assetKey,
                        amount: asset?.quantity,
                        LOT: asset?.LOT,
                        serialNumber: asset?.serialNumber,
                        expireDate: asset?.expireDate,
                        type: asset?.assetType,
                      },
                    },
                  ],
                },
              ],
            },
          });
        }
        await this.VirtualUserModel.update({
          where: {
            referenceId: input.deliveredByReferenceId || '',
          },
          update: {
            WarehouseOperation: [
              {
                create: [
                  {
                    node: {
                      assetReferenceId: asset.assetKey,
                      assetType: asset?.assetType,
                      assetExpiredDate: asset?.expireDate || null,
                      assetLOT: asset?.LOT,
                      assetSerialNumber: asset?.serialNumber,
                      amount: asset?.quantity,
                      operationDate: input?.operationDate,
                      operationType: 'USER/IN',

                      warehouseUid: input?.warehouseUid,

                      deliveryReason: input?.deliveryReason,
                      documentNo: input?.documentNo,
                      deliveryNoteNo: input?.deliveryNoteNo,
                      purchaseRequestNo: input?.purchaseRequestNo,
                      inventoryCountSlipNo: input?.inventoryCountSlipNo,
                      delivererReferenceId: input?.delivererReferenceId,
                      deliveredByReferenceId: input?.deliveredByReferenceId,
                      supplierCompanyUID: input?.supplierCompanyUID,
                      scrapReason: input?.scrapReason,
                      description: input?.description,
                    },
                  },
                ],
              },
            ],
          },
        });
      }
    } catch (err) {
      console.error('Error in receiveOperation: ', err);
      throw err;
    }
  }

  async dispatchOperation(input: WarehouseOperationInput, headers) {
    try {
      const checkWarehouse = await this.WarehouseModel.find({
        where: {
          uid: input.fromWarehouseUid || '',
        },
        selectionSet: `{
                uid
               
          }
            `,
      });
      if (checkWarehouse.length === 0) {
        throw 'warehouse does not exist!';
      }
      await Promise.all(
        input.assets.map(async (asset) => {
          const assetExist = await this.WarehouseModel.find({
            where: {
              uid: input.fromWarehouseUid || '',
            },
            selectionSet: `{
                uid
                 Assets (where: { referenceId: "${asset.assetKey}", expireDate: "${asset.expireDate}" }) {
                  amount
                  referenceId
                  expireDate
                }
          }
            `,
          });
          const currentAmount = assetExist?.[0]?.Assets?.[0]?.amount ?? 0;
          await this.WarehouseModel.update({
            where: { uid: input.fromWarehouseUid || '' },
            update: {
              Assets: [
                {
                  where: {
                    node: {
                      referenceId: asset.assetKey || '',
                      expireDate: asset.expireDate,
                    },
                  },
                  update: {
                    node: {
                      amount: currentAmount - asset.quantity,
                    },
                  },
                },
              ],
            },
          });
        }),
      );
    } catch (err) {
      console.error('Error in dispatchOperation: ', err);
      throw err;
    }
  }
  async getAssetDetails(assets: AssetInput[], headers) {
    const { authorization } = headers;
    try {
      const assetDetails = await Promise.all(
        assets.map(async (asset) => {
          let assetType = '';
          switch (asset.assetType) {
            case 'resource':
              assetType = 'resources';
              break;
            default:
              assetType = asset.assetType || '';
              break;
          }

          try {
            const response = await this.httpService.axiosRef.get(
              (await this.configService.get('ASSET_URL')) +
                `${assetType}/getByCode`,
              {
                headers: {
                  authorization,
                },
                params: {
                  key: asset.assetKey,
                },
              },
            );
            if (response.data.error) {
              console.error('Asset error:', response.data.error);
              return null;
            }
            return {
              ...response.data?.properties,
              quantity: asset.quantity,
              LOT: asset.LOT,
              expireDate: asset.expireDate,
            };
          } catch (error) {
            console.error('Asset fetch error:', error);
            return null;
          }
        }),
      );
      return assetDetails;
    } catch (error) {
      console.error('Error ---> ', error);
      return error;
    }
  }

  async createWarehouse(input: CreateWarehouseInput, headers) {
    try {
      const isCodeExist = await this.WarehouseModel.find({
        where: {
          code: input.code,
        },
      });
      if (isCodeExist.length > 0) {
        throw 'Warehouse code already exists!';
      }

      const createdWarehouse = await this.WarehouseModel.create({
        input: [
          {
            name: input?.name,
            code: input?.code,
            area: input?.area,
            type: input?.type,
            volume: input?.volume,
            description: input?.description,
            status: input?.status,
            closingTime: input?.closingTime,
            openingTime: input?.openingTime,
            requestType: input?.requestType,
            Space: {
              connectOrCreate: input.spaceKey
                ? [
                    {
                      where: {
                        node: {
                          referenceId: input.spaceKey,
                        },
                      },
                      onCreate: {
                        node: {
                          referenceId: input.spaceKey,
                        },
                      },
                    },
                  ]
                : [],
            },
            Users: {
              connectOrCreate:
                Array.isArray(input.usersUID) &&
                input.usersUID.length > 0 &&
                input.usersUID[0] !== ''
                  ? input.usersUID.map((userUID) => ({
                      where: { node: { referenceId: userUID || '' } },
                      onCreate: {
                        node: {
                          referenceId: userUID,
                        },
                      },
                    }))
                  : [],
            },
          },
        ],
      });

      return createdWarehouse;
    } catch (error) {
      console.error('Error ---> ', error);
      throw {
        errors: {
          message: error,
          success: false,
          statusCode: 0,
        },
      };
    }
  }
  async updateWarehouse(input: UpdateWarehouseInput, headers) {
    try {
      // Only check code uniqueness when a code is provided and exclude the
      // current warehouse (by uid) from the search so updates that don't
      // change the code (eg. status toggles) won't fail.
      if (input.code) {
        const isCodeExist = await this.WarehouseModel.find({
          where: {
            code: input.code,
            uid_NOT: input.warehouseUid || '',
          },
        });
        console.log('isCodeExist', isCodeExist);
        if (isCodeExist.length > 0) {
          throw 'Warehouse code already exists!';
        }
      }
      const updatedWarehouse = await this.WarehouseModel.update({
        where: { uid: input.warehouseUid || '' },
        update: {
          name: input?.name,
          code: input?.code,
          area: input?.area,
          type: input?.type,
          volume: input?.volume,
          description: input?.description,
          status: input?.status,
          closingTime: input?.closingTime,
          openingTime: input?.openingTime,
          requestType: input?.requestType,
          Space: [
            {
              disconnect: [
                {
                  where: {
                    NOT: {
                      node: {
                        referenceId: null,
                      },
                    },
                  },
                },
              ],
              connectOrCreate: input.spaceKey
                ? [
                    {
                      where: {
                        node: {
                          referenceId: input.spaceKey,
                        },
                      },
                      onCreate: {
                        node: {
                          referenceId: input.spaceKey,
                        },
                      },
                    },
                  ]
                : [],
            },
          ],
          Users: [
            {
              disconnect: [
                {
                  where: {
                    NOT: {
                      node: {
                        referenceId: null,
                      },
                    },
                  },
                },
              ],
              connectOrCreate:
                Array.isArray(input.usersUID) &&
                input.usersUID.length > 0 &&
                input.usersUID[0] !== ''
                  ? input.usersUID.map((userID) => ({
                      where: { node: { referenceId: userID || '' } },
                      onCreate: {
                        node: {
                          referenceId: userID,
                        },
                      },
                    }))
                  : [],
            },
          ],
        },
      });

      return updatedWarehouse;
    } catch (error) {
      console.error('Error ---> ', error);
      throw {
        errors: {
          message: error,
          success: false,
          statusCode: 0,
        },
      };
    }
  }
  async deleteWarehouse(input: UpdateWarehouseInput, headers) {
    try {
      const hasOperations = await this.WarehouseModel.find({
        where: {
          uid: input.warehouseUid || '',
        },
        selectionSet: `{
          WarehouseOperation {
            uid
          }
        }`,
      });

      if (
        hasOperations.length > 0 &&
        hasOperations[0].WarehouseOperation.length > 0
      ) {
        throw 'This warehouse has previously had stock in/out transactions. Therefore, it cannot be deleted; however, you can deactivate the warehouse';
      }
      const updatedWarehouse = await this.WarehouseModel.update({
        where: { uid: input.warehouseUid || '' },
        update: {
          isDeleted: true,
        },
      });

      return updatedWarehouse;
    } catch (error) {
      console.error('Error ---> ', error);
      throw {
        errors: {
          message: error,
          success: false,
          statusCode: 0,
        },
      };
    }
  }
  async createStockThreshold(input: StockThresholdInput, headers) {
    try {
      const isExist = await this.StockThresholdModel.find({
        where: {
          isDeleted: false,
          Warehouse_SOME: {
            uid: input.warehouseUid || '',
          },
          Assets_SOME: {
            referenceId: input.assetReferenceId || '',
          },
        },
      });
      let createdStockThreshold;

      if (isExist.length > 0) {
        createdStockThreshold = await this.StockThresholdModel.update({
          where: {
            uid: isExist[0].uid || '',
          },
          update: {
            min: input.min,
            max: input.max,
            critic: input.critic,
            alarm: input.alarm,
            updatedAt: new Date().toISOString(),
          },
        });
      } else {
        createdStockThreshold = await this.StockThresholdModel.create({
          input: [
            {
              min: input.min,
              max: input.max,
              critic: input.critic,
              alarm: input.alarm,
              Warehouse: {
                connect: [
                  {
                    where: {
                      node: {
                        uid: input.warehouseUid || '',
                      },
                    },
                  },
                ],
              },
              Assets: {
                connect: [
                  {
                    where: {
                      node: {
                        referenceId: input.assetReferenceId || '',
                        Warehouse_SOME: {
                          uid: input.warehouseUid || '',
                        },
                      },
                    },
                  },
                ],
              },
            },
          ],
        });
      }

      return createdStockThreshold;
    } catch (error) {
      console.error('Error ---> ', error);
      throw {
        errors: {
          message: error,
          success: false,
          statusCode: 0,
        },
      };
    }
  }
}
