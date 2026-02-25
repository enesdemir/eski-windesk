export default (dmnId) => {
    return {
      dmn: `<?xml version="1.0" encoding="UTF-8"?>
<definitions xmlns="https://www.omg.org/spec/DMN/20191111/MODEL/" xmlns:dmndi="https://www.omg.org/spec/DMN/20191111/DMNDI/" xmlns:dc="http://www.omg.org/spec/DMN/20180521/DC/" xmlns:modeler="http://camunda.org/schema/modeler/1.0" xmlns:di="http://www.omg.org/spec/DMN/20180521/DI/" id="Definitions_1xqgl9w" name="DRD" namespace="http://camunda.org/schema/1.0/dmn" exporter="Camunda Web Modeler" exporterVersion="29ba3b8" modeler:executionPlatform="Camunda Cloud" modeler:executionPlatformVersion="8.6.0">
  <decision id="${dmnId}" name="Decision 1">
    <informationRequirement id="InformationRequirement_077i5yd">
      <requiredInput href="#InputData_0mi7lba" />
    </informationRequirement>
    <informationRequirement id="InformationRequirement_1fnjbdy">
      <requiredInput href="#InputData_0xo3ylg" />
    </informationRequirement>
    <informationRequirement id="InformationRequirement_00vzbza">
      <requiredInput href="#InputData_0lm3b3r" />
    </informationRequirement>
    <decisionTable id="DecisionTable_0sfrljz" hitPolicy="RULE ORDER">
      <input id="Input_1" label="workflow">
        <inputExpression id="InputExpression_1" typeRef="string">
          <text>workflow</text>
        </inputExpression>
      </input>
      <input id="InputClause_1t3e8rl" label="state">
        <inputExpression id="LiteralExpression_0z1d13n" typeRef="string">
          <text>state</text>
        </inputExpression>
      </input>
      <input id="InputClause_0u4u7x3" label="category">
        <inputExpression id="LiteralExpression_085jv7w" typeRef="string">
          <text>category</text>
        </inputExpression>
      </input>
      <output id="Output_1" label="userGroup" name="userGroup" typeRef="string" />
    </decisionTable>
  </decision>
  <inputData id="InputData_0mi7lba" name="workflow" />
  <inputData id="InputData_0xo3ylg" name="state" />
  <inputData id="InputData_0lm3b3r" name="category" />
  <dmndi:DMNDI>
    <dmndi:DMNDiagram>
      <dmndi:DMNShape dmnElementRef="${dmnId}">
        <dc:Bounds height="80" width="180" x="440" y="80" />
      </dmndi:DMNShape>
      <dmndi:DMNShape id="DMNShape_1bcfpmh" dmnElementRef="InputData_0mi7lba">
        <dc:Bounds height="45" width="125" x="158" y="238" />
      </dmndi:DMNShape>
      <dmndi:DMNShape id="DMNShape_00jwta3" dmnElementRef="InputData_0xo3ylg">
        <dc:Bounds height="45" width="125" x="437" y="238" />
      </dmndi:DMNShape>
      <dmndi:DMNShape id="DMNShape_1n1c18v" dmnElementRef="InputData_0lm3b3r">
        <dc:Bounds height="45" width="125" x="657" y="238" />
      </dmndi:DMNShape>
      <dmndi:DMNEdge id="DMNEdge_1ro8buc" dmnElementRef="InformationRequirement_077i5yd">
        <di:waypoint x="221" y="238" />
        <di:waypoint x="485" y="180" />
        <di:waypoint x="485" y="160" />
      </dmndi:DMNEdge>
      <dmndi:DMNEdge id="DMNEdge_0twqpgq" dmnElementRef="InformationRequirement_1fnjbdy">
        <di:waypoint x="500" y="238" />
        <di:waypoint x="530" y="180" />
        <di:waypoint x="530" y="160" />
      </dmndi:DMNEdge>
      <dmndi:DMNEdge id="DMNEdge_1eau9ky" dmnElementRef="InformationRequirement_00vzbza">
        <di:waypoint x="720" y="238" />
        <di:waypoint x="575" y="180" />
        <di:waypoint x="575" y="160" />
      </dmndi:DMNEdge>
    </dmndi:DMNDiagram>
  </dmndi:DMNDI>
</definitions>

`,
    };
  };
  