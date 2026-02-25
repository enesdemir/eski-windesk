// filepath: /c:/Users/omerb/OneDrive/Masaüstü/pdf-editor/convertFontToBase64.js
const fs = require('fs');
const path = require('path');

const fontPath1 = path.join(__dirname, '/files/AdobeArabicBold.ttf'); // Update the path to your font file
const fontPath2 = path.join(__dirname, '/files/GothamXNarrow-Bold.ttf'); // Update the path to your font file
const fontPath3 = path.join(__dirname, '/files/GothamNarrow-Medium.ttf'); // Update the path to your font file
const fontData1 = fs.readFileSync(fontPath1);
const fontData2 = fs.readFileSync(fontPath2);
const fontData3 = fs.readFileSync(fontPath3);
const base64Font1 = fontData1.toString('base64');
const base64Font2 = fontData2.toString('base64');
const base64Font3 = fontData3.toString('base64');



fs.writeFileSync(path.join(__dirname, '/AdobeArabicBoldBase64.js'), `export default "${base64Font1}";`);
fs.writeFileSync(path.join(__dirname, '/GothamXNarrowBoldBase64.js'), `export default "${base64Font2}";`);
fs.writeFileSync(path.join(__dirname, '/GothamNarrowMediumBase64.js'), `export default "${base64Font3}";`);