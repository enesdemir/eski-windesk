export default (dmnId) => {
    return {
      dmn: `<?xml version="1.0" encoding="UTF-8"?>
<definitions xmlns="https://www.omg.org/spec/DMN/20191111/MODEL/" xmlns:dmndi="https://www.omg.org/spec/DMN/20191111/DMNDI/" xmlns:dc="http://www.omg.org/spec/DMN/20180521/DC/" xmlns:modeler="http://camunda.org/schema/modeler/1.0" xmlns:di="http://www.omg.org/spec/DMN/20180521/DI/" id="Definitions_0eiwy9y" name="DRD" namespace="http://camunda.org/schema/1.0/dmn" exporter="Camunda Web Modeler" exporterVersion="29ba3b8" modeler:executionPlatform="Camunda Cloud" modeler:executionPlatformVersion="8.6.0">
  <decision id="${dmnId}" name="sla">
    <informationRequirement id="InformationRequirement_0chnppo">
      <requiredInput href="#InputData_0iolgr9" />
    </informationRequirement>
    <informationRequirement id="InformationRequirement_0t2cr9z">
      <requiredInput href="#InputData_1m9eyqw" />
    </informationRequirement>
    <informationRequirement id="InformationRequirement_19tjqk5">
      <requiredInput href="#InputData_081ujxn" />
    </informationRequirement>
    <decisionTable id="DecisionTable_1qnggiy" hitPolicy="RULE ORDER">
      <input id="Input_1" label="workFlow">
        <inputExpression id="InputExpression_1" typeRef="string">
          <text>workFlow</text>
        </inputExpression>
      </input>
      <input id="InputClause_1i7g6ru" label="requestType">
        <inputExpression id="LiteralExpression_0wwluii" typeRef="string">
          <text>requestType</text>
        </inputExpression>
      </input>
      <input id="InputClause_1a73b2j" label="priority">
        <inputExpression id="LiteralExpression_0oqmuyr" typeRef="string">
          <text>priority</text>
        </inputExpression>
      </input>
      <output id="Output_1" label="sla" name="sla" typeRef="string" />
      <rule id="DecisionRule_1luehfh">
        <inputEntry id="UnaryTests_1r2m5zl">
          <text>"?"</text>
        </inputEntry>
        <inputEntry id="UnaryTests_1j6pmmk">
          <text></text>
        </inputEntry>
        <inputEntry id="UnaryTests_1fjtx4v">
          <text></text>
        </inputEntry>
        <outputEntry id="LiteralExpression_0iqa90g">
          <text>"?"</text>
        </outputEntry>
      </rule>
    </decisionTable>
  </decision>
  <inputData id="InputData_0iolgr9" name="workFlow" />
  <inputData id="InputData_1m9eyqw" name="requestType" />
  <inputData id="InputData_081ujxn" name="priority" />
  <dmndi:DMNDI>
    <dmndi:DMNDiagram>
      <dmndi:DMNShape dmnElementRef="${dmnId}">
        <dc:Bounds height="80" width="180" x="360" y="60" />
      </dmndi:DMNShape>
      <dmndi:DMNShape id="DMNShape_0vmyim2" dmnElementRef="InputData_0iolgr9">
        <dc:Bounds height="45" width="125" x="158" y="218" />
      </dmndi:DMNShape>
      <dmndi:DMNShape id="DMNShape_1pejk3r" dmnElementRef="InputData_1m9eyqw">
        <dc:Bounds height="45" width="125" x="328" y="219" />
      </dmndi:DMNShape>
      <dmndi:DMNShape id="DMNShape_0r1m427" dmnElementRef="InputData_081ujxn">
        <dc:Bounds height="45" width="125" x="498" y="219" />
      </dmndi:DMNShape>
      <dmndi:DMNEdge id="DMNEdge_0vsa5im" dmnElementRef="InformationRequirement_0chnppo">
        <di:waypoint x="221" y="218" />
        <di:waypoint x="405" y="160" />
        <di:waypoint x="405" y="140" />
      </dmndi:DMNEdge>
      <dmndi:DMNEdge id="DMNEdge_0oibgdl" dmnElementRef="InformationRequirement_0t2cr9z">
        <di:waypoint x="391" y="219" />
        <di:waypoint x="450" y="160" />
        <di:waypoint x="450" y="140" />
      </dmndi:DMNEdge>
      <dmndi:DMNEdge id="DMNEdge_14c10jh" dmnElementRef="InformationRequirement_19tjqk5">
        <di:waypoint x="561" y="219" />
        <di:waypoint x="495" y="160" />
        <di:waypoint x="495" y="140" />
      </dmndi:DMNEdge>
    </dmndi:DMNDiagram>
  </dmndi:DMNDI>
</definitions>`,
    };
  };
  