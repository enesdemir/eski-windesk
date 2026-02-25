import * as moment from 'moment';

export const getUniqObjectArrByKey = (key: string, array: [any]) => {
  return [...new Map(array.map((item) => [item[key], item])).values()];
};

export function getCurrentTime() {
  return moment().toISOString(true);
}

export function replaceKeysInJson(data: any, replacements: { [key: string]: string }) {
  // Iterate over each key in the JSON object
  for (const key in data) {
    if (typeof data[key] === "object" && data[key] !== null) {
      // If the value is an object, call the function recursively
      replaceKeysInJson(data[key], replacements);
    } else if (typeof data[key] === "string") {
      // Find all occurrences of {{key}} using regex
      const matches = data[key].match(/{{(.*?)}}/g);
      if (matches) {
        matches.forEach((match) => {
          // Extract the key name from {{key}}
          const keyName = match.slice(2, -2);
          if (keyName in replacements) {
            // Replace {{key}} with the corresponding value from replacements
            data[key] = data[key].replace(match, replacements[keyName]);
          }
        });
      }
    }
  }
}


export function extractKeys(template) {
  const regex = /{{(.*?)}}/g;
  const keys = new Set();
  let match;

  while ((match = regex.exec(template)) !== null) {
    keys.add(match[1].trim());
  }

  return Array.from(keys);
}

export function matchKeysWithData(template, data) {
  const keys = extractKeys(template);
  const matchedData = {};

  keys.forEach((key:string) => {
    matchedData[key] = data[key] || `{{${key}}}`; // Eğer data'da yoksa, şablonda aynen bırakılır
  });

  return JSON.parse(JSON.stringify(template), (key, value) => {
    if (typeof value === 'string') {
      return value.replace(
        /{{(.*?)}}/g,
        (match, p1) => matchedData[p1.trim()] || match
      );
    }
    return value;
  });
}