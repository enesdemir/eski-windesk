export default (dmnId) => {
    return {
      dmn: `<?xml version="1.0" encoding="UTF-8"?>
<definitions xmlns="https://www.omg.org/spec/DMN/20191111/MODEL/" xmlns:dmndi="https://www.omg.org/spec/DMN/20191111/DMNDI/" xmlns:dc="http://www.omg.org/spec/DMN/20180521/DC/" xmlns:modeler="http://camunda.org/schema/modeler/1.0" xmlns:di="http://www.omg.org/spec/DMN/20180521/DI/" id="Definitions_0ak54qq" name="DRD" namespace="http://camunda.org/schema/1.0/dmn" exporter="Camunda Web Modeler" exporterVersion="29ba3b8" modeler:executionPlatform="Camunda Cloud" modeler:executionPlatformVersion="8.6.0">
  <decision id="${dmnId}" name="WorkFlow">
    <informationRequirement id="InformationRequirement_0m22620">
      <requiredInput href="#InputData_0vht0ay" />
    </informationRequirement>
    <informationRequirement id="InformationRequirement_08p2yqy">
      <requiredInput href="#InputData_05293s2" />
    </informationRequirement>
    <informationRequirement id="InformationRequirement_0a90yb6">
      <requiredInput href="#InputData_1xsbxqb" />
    </informationRequirement>
    <informationRequirement id="InformationRequirement_0tj5c6p">
      <requiredInput href="#InputData_1f8631y" />
    </informationRequirement>
    <informationRequirement id="InformationRequirement_1l5hu91">
      <requiredInput href="#InputData_1jmcwpz" />
    </informationRequirement>
    <decisionTable id="DecisionTable_04zud7l">
      <input id="Input_1" label="taskType">
        <inputExpression id="InputExpression_1" typeRef="string">
          <text>taskType</text>
        </inputExpression>
      </input>
      <input id="InputClause_0myd4ji" label="workSpace">
        <inputExpression id="LiteralExpression_0nw99c6" typeRef="string">
          <text>workSpace</text>
        </inputExpression>
      </input>
      <input id="InputClause_0u9dqzv" label="requestType">
        <inputExpression id="LiteralExpression_1padafp" typeRef="string">
          <text>requestType</text>
        </inputExpression>
      </input>
      <input id="InputClause_0k2saoe" label="woCategory">
        <inputExpression id="LiteralExpression_0o65zo8" typeRef="string">
          <text>woCategory</text>
        </inputExpression>
      </input>
      <input id="InputClause_1gf02fc" label="priority">
        <inputExpression id="LiteralExpression_17om939" typeRef="string">
          <text>priority</text>
        </inputExpression>
      </input>
      <output id="Output_1" label="workFlow" name="workFlow" typeRef="string" />
      <rule id="DecisionRule_1rrdmr6">
        <inputEntry id="UnaryTests_1idqbpx">
          <text>"Fault001"</text>
        </inputEntry>
        <inputEntry id="UnaryTests_00zauzd">
          <text>"?"</text>
        </inputEntry>
        <inputEntry id="UnaryTests_01jyb5e">
          <text></text>
        </inputEntry>
        <inputEntry id="UnaryTests_0sclihi">
          <text></text>
        </inputEntry>
        <inputEntry id="UnaryTests_1og3gvk">
          <text></text>
        </inputEntry>
        <outputEntry id="LiteralExpression_0xxras2">
          <text>"?"</text>
        </outputEntry>
      </rule>
    </decisionTable>
  </decision>
  <inputData id="InputData_0vht0ay" name="taskType" />
  <inputData id="InputData_05293s2" name="workSpace" />
  <inputData id="InputData_1xsbxqb" name="requestType" />
  <inputData id="InputData_1f8631y" name="woCategory" />
  <inputData id="InputData_1jmcwpz" name="priority" />
  <dmndi:DMNDI>
    <dmndi:DMNDiagram>
      <dmndi:DMNShape dmnElementRef="${dmnId}">
        <dc:Bounds height="80" width="180" x="410" y="70" />
      </dmndi:DMNShape>
      <dmndi:DMNShape id="DMNShape_05745t6" dmnElementRef="InputData_0vht0ay">
        <dc:Bounds height="45" width="125" x="158" y="218" />
      </dmndi:DMNShape>
      <dmndi:DMNEdge id="DMNEdge_1ioyppg" dmnElementRef="InformationRequirement_0m22620">
        <di:waypoint x="221" y="218" />
        <di:waypoint x="440" y="170" />
        <di:waypoint x="440" y="150" />
      </dmndi:DMNEdge>
      <dmndi:DMNShape id="DMNShape_0c8uawq" dmnElementRef="InputData_05293s2">
        <dc:Bounds height="45" width="125" x="317" y="218" />
      </dmndi:DMNShape>
      <dmndi:DMNEdge id="DMNEdge_1k1rt6t" dmnElementRef="InformationRequirement_08p2yqy">
        <di:waypoint x="380" y="218" />
        <di:waypoint x="470" y="170" />
        <di:waypoint x="470" y="150" />
      </dmndi:DMNEdge>
      <dmndi:DMNShape id="DMNShape_07ob55o" dmnElementRef="InputData_1xsbxqb">
        <dc:Bounds height="45" width="125" x="468" y="219" />
      </dmndi:DMNShape>
      <dmndi:DMNEdge id="DMNEdge_04uvpw3" dmnElementRef="InformationRequirement_0a90yb6">
        <di:waypoint x="531" y="219" />
        <di:waypoint x="500" y="170" />
        <di:waypoint x="500" y="150" />
      </dmndi:DMNEdge>
      <dmndi:DMNShape id="DMNShape_0qrdfzm" dmnElementRef="InputData_1f8631y">
        <dc:Bounds height="45" width="125" x="628" y="220" />
      </dmndi:DMNShape>
      <dmndi:DMNEdge id="DMNEdge_1uze1ad" dmnElementRef="InformationRequirement_0tj5c6p">
        <di:waypoint x="691" y="220" />
        <di:waypoint x="530" y="170" />
        <di:waypoint x="530" y="150" />
      </dmndi:DMNEdge>
      <dmndi:DMNShape id="DMNShape_0u3svad" dmnElementRef="InputData_1jmcwpz">
        <dc:Bounds height="45" width="125" x="807" y="219" />
      </dmndi:DMNShape>
      <dmndi:DMNEdge id="DMNEdge_062lgg3" dmnElementRef="InformationRequirement_1l5hu91">
        <di:waypoint x="870" y="219" />
        <di:waypoint x="560" y="170" />
        <di:waypoint x="560" y="150" />
      </dmndi:DMNEdge>
    </dmndi:DMNDiagram>
  </dmndi:DMNDI>
</definitions>
`,
    };
  };
  