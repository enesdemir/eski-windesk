import { XMLBuilder, XMLParser } from 'fast-xml-parser';


export function parseDMN(xmlString: string) {
  let parsedRules;
  const parser = new XMLParser({
      ignoreAttributes: false,
  });
  const jsonObj = parser.parse(xmlString);
  
  const rules = jsonObj['definitions']['decision']['decisionTable']['rule'];
  if(Array.isArray(rules)){
    parsedRules = rules.map((rule: any) => {
      const inputs = Array.isArray(rule['inputEntry']) ? rule['inputEntry'].map((input: any) => input['text'] || '-') : [rule['inputEntry']['text']] || '-'; ;
      const outputs = Array.isArray(rule['outputEntry']) ? rule['outputEntry'].map((output: any) => output['text'] || '-') : [rule['outputEntry']['text']] || '-' ;
  
      return {
        inputs,
        outputs
      };
    });
  }
  else {
    if(rules !=undefined){
      const inputs =  Array.isArray(rules['inputEntry']) ?  rules['inputEntry'].map((input: any) => input['text'] || '-') : [rules['inputEntry']['text']] || '-';
      const outputs = Array.isArray(rules['outputEntry']) ?  rules['outputEntry'].map((output: any) => output['text'] || '-') : [rules['outputEntry']['text']] || '-'
      parsedRules = [{inputs,outputs}]
    }
    else {    
      parsedRules=[]
    }

  }

 

  // JSON'dan sadece rule'ları sil, diğer her şeyi koru
  const jsonObjWithoutRules = { ...jsonObj }; // Orijinal objeyi değiştirmemek için kopyalıyoruz
  jsonObjWithoutRules['definitions']['decision']['decisionTable']['rule'] = []; // rule'ları boş yapıyoruz

  // Tekrar XML formatına dönüştürme
  const builder = new XMLBuilder({
    ignoreAttributes: false,
    format: true
  });
  const xmlWithoutRules = builder.build(jsonObjWithoutRules);

  return {
    parsedRules,
    xmlWithoutRules
  };
}

export function addNewRuleAndMerge(
  xmlWithoutRules: string,
  parsedRules: Array<{ inputs: string[], outputs: string[] }>,
  newRule: { inputs: string[], outputs: string[] }
) {
  // Eski kuralları tutup yeni kuralı ekleyelim
  let newRule2 = {inputs:newRule.inputs.map(value => String(value)),outputs:newRule.outputs.map(value => String(value))}
  const updatedRules = [...parsedRules, newRule2];

  // Yeni JSON objesini parse ederek üzerine kuralları ekleyelim
  const parser = new XMLParser({
    ignoreAttributes: false,
  });
  const jsonObjWithoutRules = parser.parse(xmlWithoutRules);

  // Input ve output değerlerine çift tırnak ekleme işlemi
  const addQuotesIfNeeded = (value: string) => {
    if (!value.startsWith('"') && !value.endsWith('"')) {
      return `"${value}"`; // Eğer tırnak yoksa ekle
    }
    return value; // Zaten tırnaklıysa olduğu gibi bırak
  };

  // Yeni kuralların eklenmesi
  const newRulesForXml = updatedRules.map((rule, index) => ({
    '@_id': `DecisionRule_${index + 1}`,
    inputEntry: rule.inputs.map((input: string, inputIndex: number) => ({
      '@_id': `UnaryTests_${index + 1}_${inputIndex + 1}`,
      text: addQuotesIfNeeded(input) // Tırnakları kontrol et ve ekle
    })),
    outputEntry: rule.outputs.map((output: string, outputIndex: number) => ({
      '@_id': `LiteralExpression_${index + 1}_${outputIndex + 1}`,
      text: addQuotesIfNeeded(output) // Tırnakları kontrol et ve ekle
    }))
  }));

  // Mevcut JSON yapısına yeni kuralları ekle
  jsonObjWithoutRules['definitions']['decision']['decisionTable']['rule'] = newRulesForXml;

  // Tekrar XML formatına dönüştürme
  const builder = new XMLBuilder({
    ignoreAttributes: false,
    format: true
  });
  const updatedXml = builder.build(jsonObjWithoutRules);

  return updatedXml;
}


export function removeRuleAndMerge(
  xmlWithoutRules: string,
  parsedRules: Array<{ inputs: string[], outputs: string[] }>,
) {
  // Eski kuralları tutup yeni kuralı ekleyelim
  const updatedRules = [...parsedRules];

  // Yeni JSON objesini parse ederek üzerine kuralları ekleyelim
  const parser = new XMLParser({
    ignoreAttributes: false,
  });
  const jsonObjWithoutRules = parser.parse(xmlWithoutRules);

  // Input ve output değerlerine çift tırnak ekleme işlemi
  const addQuotesIfNeeded = (value: string) => {
    if (!value.startsWith('"') && !value.endsWith('"')) {
      return `"${value}"`; // Eğer tırnak yoksa ekle
    }
    return value; // Zaten tırnaklıysa olduğu gibi bırak
  };

  // Yeni kuralların eklenmesi
  const newRulesForXml = updatedRules.map((rule, index) => ({
    '@_id': `DecisionRule_${index + 1}`,
    inputEntry: rule.inputs.map((input: string, inputIndex: number) => ({
      '@_id': `UnaryTests_${index + 1}_${inputIndex + 1}`,
      text: addQuotesIfNeeded(input) // Tırnakları kontrol et ve ekle
    })),
    outputEntry: rule.outputs.map((output: string, outputIndex: number) => ({
      '@_id': `LiteralExpression_${index + 1}_${outputIndex + 1}`,
      text: addQuotesIfNeeded(output) // Tırnakları kontrol et ve ekle
    }))
  }));

  // Mevcut JSON yapısına yeni kuralları ekle
  jsonObjWithoutRules['definitions']['decision']['decisionTable']['rule'] = newRulesForXml;

  // Tekrar XML formatına dönüştürme
  const builder = new XMLBuilder({
    ignoreAttributes: false,
    format: true
  });
  const updatedXml = builder.build(jsonObjWithoutRules);

  return updatedXml;
}






const extractProperties = (items: any[], properties: string[]): any[] => {
    return items?.map((item: any) => {
      const extracted: { [key: string]: any } = {};
      properties.forEach((prop: string) => {
        extracted[prop] = item[prop];
      });
      return extracted;
    });
  };

 export const newQuery = (data: any, type: string[], properties: string[]) => {
  
    type.forEach((path) => {
      data = data?.[path];
    });

    if (!data?.length) {
      return []};
    const result = extractProperties(data, properties);

    return result;
  };

  export const newQueryV2 = (data: any, type: string[], properties: string[]) => {
    // 1. type içindeki path'leri takip ederek data'yı istediğimiz noktaya kadar kırıyoruz.
    type.forEach((path) => {
      data = data?.[path];
    });
  
    // 2. Data bir dizi değilse veya boşsa direkt boş dizi dön.
    if (!Array.isArray(data) || !data.length) {
      return [];
    }
  
    // 3. Her bir elemanda node varsa node'un içindeki veriyi, yoksa kendi verisini kullanıyoruz.
    const mappedData = data.map((item: any) => (item?.node ? item.node : item));
  
    // 4. Belirlenen property'leri çekiyoruz.
    const result = extractProperties(mappedData, properties);
  
    return result;
  };

  export  const findNameByIdOrCode = (list, idOrCode) => {
    const item = list?.find((entry) =>{
      const cleanedIdOrCode = idOrCode?.replace(/^"|"$/g, '');
     return entry.id?.toString() === cleanedIdOrCode || 
            entry.code?.toString() === cleanedIdOrCode || 
            entry.name?.toString() === cleanedIdOrCode || 
            entry.key?.toString() === cleanedIdOrCode
    });
    return item ? item.name : idOrCode;  // Return name if found, otherwise return idOrCode as fallback
  };