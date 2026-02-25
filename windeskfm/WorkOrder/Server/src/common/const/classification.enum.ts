export enum PriorityEnum {
    PRIORITY1 = 'Priority1', //'Düşük',
    PRIORITY2= 'Priority2', //'Orta',
    PRIORITY3 = 'Priority3', //'Geçici Öncelik',
    PRIORITY4 = 'Priority4', //'Acil - Kritik Durum'
  }

  export enum RequestStatusEnum {
    REQUEST_STATUS1 = 'RequestStatus1', //'Açık',
    REQUEST_STATUS2 = 'RequestStatus2', //'İşleme Alındı',
    REQUEST_STATUS3 = 'RequestStatus3', //'Tamamlandı',
    REQUEST_STATUS4 = 'RequestStatus4', //'İptal'
  }  

  export enum PenaltyClassificationCodeEnum {
    xA = 'AreaClass', 
    xB = 'AreaClass', 
    xC = 'AreaClass', 
    xD = 'AreaClass',
    xE = 'AreaClass',

    ke1 = 'SLAKEClass',
    ke2 = 'SLAKEClass',
    ke3 = 'SLAKEClass',
    ke4 = 'SLAKEClass',

    kysUrgent = 'SLAKYSClass',
    kysImmediatly = 'SLAKYSClass',
    kysRegular = 'SLAKYSClass',
    kysPlanned = 'SLAKYSClass',

    kdsUrgent = 'SLAKDSClass',
    kdsImmediatly = 'SLAKDSClass',
    kdsRegular = 'SLAKDSClass',
    kdsPlanned = 'SLAKDSClass',

    yHigh = 'SLAImportanceLevel',
    yMedium = 'SLAImportanceLevel',
    yLow = 'SLAImportanceLevel',

    heHigh = 'SLAHEClass',
    heMedium = 'SLAHEClass',
    heLow = 'SLAHEClass',

    hysUrgent = 'SLAHYSClass',
    hysImmediatly = 'SLAHYSClass',
    hysRegular = 'SLAHYSClass',
    hysPlanned = 'SLAHYSClass',

    hdsUrgent = 'SLAHDSClass',
    hdsImmediatly = 'SLAHDSClass',
    hdsRegular = 'SLAHDSClass',
    hdsPlanned = 'SLAHDSClass'
  }  

  export enum PenaltyClassificationLabelEnum {
      AreaClass = 'AreaClass', 
      SLAKEClass = 'SLAKEClass',
      SLAKYSClass = 'SLAKYSClass',
      SLAKDSClass = 'SLAKDSClass',
      SLAImportanceLevel = 'SLAImportanceLevel',
      SLAHYSClass = 'SLAHYSClass',
      SLAHDSClass = 'SLAHDSClass',
      SLAHEClass = 'SLAHEClass'
  }