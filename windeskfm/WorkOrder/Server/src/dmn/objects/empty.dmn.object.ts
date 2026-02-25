export default (dmnId) => {
    return {
      dmn: `<?xml version="1.0" encoding="UTF-8"?>
<definitions xmlns="https://www.omg.org/spec/DMN/20191111/MODEL/" xmlns:dmndi="https://www.omg.org/spec/DMN/20191111/DMNDI/" xmlns:dc="http://www.omg.org/spec/DMN/20180521/DC/" xmlns:di="http://www.omg.org/spec/DMN/20180521/DI/" xmlns:biodi="http://bpmn.io/schema/dmn/biodi/2.0" xmlns:modeler="http://camunda.org/schema/modeler/1.0" id="task" name="Task" namespace="http://camunda.org/schema/1.0/dmn" exporter="Camunda Modeler" exporterVersion="4.0.0" modeler:executionPlatform="Camunda Cloud" modeler:executionPlatformVersion="8.6.0">
  <inputData id="InputData_0coiw97" name="location" />
  <inputData id="InputData_1gi1how" name="woCategory" />
  <inputData id="InputData_0iwz1z5" name="requestType" />
  <decision id="${dmnId}" name="workspace">
    <informationRequirement id="InformationRequirement_0uu7555">
      <requiredInput href="#InputData_0coiw97" />
    </informationRequirement>
    <informationRequirement id="InformationRequirement_0p8ogae">
      <requiredInput href="#InputData_1gi1how" />
    </informationRequirement>
    <informationRequirement id="InformationRequirement_002wlcy">
      <requiredInput href="#InputData_0iwz1z5" />
    </informationRequirement>
    <decisionTable id="DecisionTable_1gxh73t" hitPolicy="RULE ORDER">
      <input id="InputClause_1rrec2h" label="taskType" biodi:width="220">
        <inputExpression id="LiteralExpression_0pqu76j" typeRef="string">
          <text>taskType</text>
        </inputExpression>
      </input>
      <input id="InputClause_198rhy9" label="woCategory">
        <inputExpression id="LiteralExpression_1o3mm4i" typeRef="string">
          <text>woCategory</text>
        </inputExpression>
      </input>
      <input id="InputClause_1gzca1e" label="requestType">
        <inputExpression id="LiteralExpression_0s7zifi" typeRef="string">
          <text>requestType</text>
        </inputExpression>
      </input>
      <output id="OutputClause_1i7tu69" label="workSpaceId" name="identifier" typeRef="string" />
      <output id="OutputClause_0lue0v9" label="workSpaceLabel" name="label" typeRef="string" />
      <rule id="DecisionRule_0zv3761">
        <inputEntry id="UnaryTests_0ao8u8d">
          <text>"Fault001"</text>
        </inputEntry>
        <inputEntry id="UnaryTests_1x249yj">
          <text></text>
        </inputEntry>
        <inputEntry id="UnaryTests_0s7ppty">
          <text></text>
        </inputEntry>
        <outputEntry id="LiteralExpression_16aih94">
          <text>"1410"</text>
        </outputEntry>
        <outputEntry id="LiteralExpression_19axjyw">
          <text>"WorkSpace"</text>
        </outputEntry>
      </rule>
    </decisionTable>
  </decision>
  <dmndi:DMNDI>
    <dmndi:DMNDiagram>
      <dmndi:DMNShape dmnElementRef="${dmnId}">
        <dc:Bounds height="45" width="125" x="188" y="217" />
      </dmndi:DMNShape>
      <dmndi:DMNShape id="DMNShape_1xiou7j" dmnElementRef="InputData_1gi1how">
        <dc:Bounds height="45" width="125" x="407" y="217" />
      </dmndi:DMNShape>
      <dmndi:DMNShape id="DMNShape_0vgwlg5" dmnElementRef="InputData_0iwz1z5">
        <dc:Bounds height="45" width="125" x="667" y="217" />
      </dmndi:DMNShape>
      <dmndi:DMNShape id="DMNShape_1mlr2pd" dmnElementRef="DMN_WO_GenericV2">
        <dc:Bounds height="80" width="180" x="330" y="80" />
      </dmndi:DMNShape>
      <dmndi:DMNEdge id="DMNEdge_166ucm0" dmnElementRef="InformationRequirement_0uu7555">
        <di:waypoint x="251" y="217" />
        <di:waypoint x="375" y="180" />
        <di:waypoint x="375" y="160" />
      </dmndi:DMNEdge>
      <dmndi:DMNEdge id="DMNEdge_1nrlzwe" dmnElementRef="InformationRequirement_0p8ogae">
        <di:waypoint x="470" y="217" />
        <di:waypoint x="420" y="180" />
        <di:waypoint x="420" y="160" />
      </dmndi:DMNEdge>
      <dmndi:DMNEdge id="DMNEdge_0mlrbrx" dmnElementRef="InformationRequirement_002wlcy">
        <di:waypoint x="730" y="217" />
        <di:waypoint x="465" y="180" />
        <di:waypoint x="465" y="160" />
      </dmndi:DMNEdge>
    </dmndi:DMNDiagram>
  </dmndi:DMNDI>
</definitions>
`,
    };
  };
  
