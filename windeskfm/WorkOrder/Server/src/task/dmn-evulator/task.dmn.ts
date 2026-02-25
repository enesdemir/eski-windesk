export let taskDmn = `
<?xml version="1.0" encoding="UTF-8"?>
<definitions xmlns="https://www.omg.org/spec/DMN/20191111/MODEL/" xmlns:dmndi="https://www.omg.org/spec/DMN/20191111/DMNDI/" xmlns:dc="http://www.omg.org/spec/DMN/20180521/DC/" xmlns:di="http://www.omg.org/spec/DMN/20180521/DI/" xmlns:biodi="http://bpmn.io/schema/dmn/biodi/2.0" id="task" name="Task" namespace="http://camunda.org/schema/1.0/dmn" exporter="dmn-js (https://demo.bpmn.io/dmn)" exporterVersion="14.1.1">
  <inputData id="InputData_12t6q7u" name="location" />
  <decision id="Decision_0aglil2" name="folder">
    <informationRequirement id="InformationRequirement_12byzg0">
      <requiredInput href="#InputData_12t6q7u" />
    </informationRequirement>
    <decisionTable id="DecisionTable_0frsty3" hitPolicy="RULE ORDER">
      <input id="InputClause_03ku5r7" label="location" biodi:width="193">
        <inputExpression id="LiteralExpression_1rrzuxm" typeRef="string">
          <text>location</text>
        </inputExpression>
      </input>
      <output id="OutputClause_0r9pb9o" label="folderId" name="identifier" typeRef="string" />
      <output id="OutputClause_03nmrqe" label="folderLabel" name="label" typeRef="string" />
      <rule id="DecisionRule_0p3fjbu">
        <inputEntry id="UnaryTests_1kglei1">
          <text>"960"</text>
        </inputEntry>
        <outputEntry id="LiteralExpression_0r3xe7k">
          <text>"236"</text>
        </outputEntry>
        <outputEntry id="LiteralExpression_1me7jjr">
          <text>"Folder"</text>
        </outputEntry>
      </rule>
      <rule id="DecisionRule_0asffmo">
        <inputEntry id="UnaryTests_0icek0m">
          <text>"963"</text>
        </inputEntry>
        <outputEntry id="LiteralExpression_1t73n7y">
          <text>"238"</text>
        </outputEntry>
        <outputEntry id="LiteralExpression_10fha68">
          <text>"Folder"</text>
        </outputEntry>
      </rule>
      <rule id="DecisionRule_0fvfm3r">
        <inputEntry id="UnaryTests_1kr3g8t">
          <text></text>
        </inputEntry>
        <outputEntry id="LiteralExpression_11m0ctk">
          <text>"54"</text>
        </outputEntry>
        <outputEntry id="LiteralExpression_0i847lf">
          <text>"WorkSpace"</text>
        </outputEntry>
      </rule>
    </decisionTable>
  </decision>
  <dmndi:DMNDI>
    <dmndi:DMNDiagram id="DMNDiagram_05sfxgt">
      <dmndi:DMNShape id="DMNShape_1pi8h7o" dmnElementRef="InputData_12t6q7u">
        <dc:Bounds height="45" width="125" x="167" y="327" />
      </dmndi:DMNShape>
      <dmndi:DMNEdge id="DMNEdge_1yqy6ke" dmnElementRef="InformationRequirement_12byzg0">
        <di:waypoint x="230" y="327" />
        <di:waypoint x="250" y="180" />
        <di:waypoint x="250" y="160" />
      </dmndi:DMNEdge>
      <dmndi:DMNShape id="DMNShape_1v4d7xe" dmnElementRef="Decision_0aglil2">
        <dc:Bounds height="80" width="180" x="160" y="80" />
      </dmndi:DMNShape>
    </dmndi:DMNDiagram>
  </dmndi:DMNDI>
</definitions>
`;


export let taskDmnDeneme = `
<?xml version="1.0" encoding="UTF-8"?>
<definitions xmlns="https://www.omg.org/spec/DMN/20191111/MODEL/" xmlns:dmndi="https://www.omg.org/spec/DMN/20191111/DMNDI/" xmlns:dc="http://www.omg.org/spec/DMN/20180521/DC/" xmlns:di="http://www.omg.org/spec/DMN/20180521/DI/" xmlns:biodi="http://bpmn.io/schema/dmn/biodi/2.0" id="task" name="Task" namespace="http://camunda.org/schema/1.0/dmn" exporter="dmn-js (https://demo.bpmn.io/dmn)" exporterVersion="14.1.1">
  <inputData id="InputData_12t6q7u" name="location" />
  <decision id="Decision_0aglil2" name="folder">
    <informationRequirement id="InformationRequirement_12byzg0">
      <requiredInput href="#InputData_12t6q7u" />
    </informationRequirement>
    <decisionTable id="DecisionTable_0frsty3">
      <input id="InputClause_03ku5r7" label="location" biodi:width="193">
        <inputExpression id="LiteralExpression_1rrzuxm" typeRef="string">
          <text>location</text>
        </inputExpression>
      </input>
      <output id="OutputClause_0r9pb9o" label="folderId" name="identifier" typeRef="string" />
      <output id="OutputClause_03nmrqe" label="folderLabel" name="label" typeRef="string" />
      <rule id="DecisionRule_0p3fjbu">
        <inputEntry id="UnaryTests_1kglei1">
          <text>"960"</text>
        </inputEntry>
        <outputEntry id="LiteralExpression_0r3xe7k">
          <text>"508"</text>
        </outputEntry>
        <outputEntry id="LiteralExpression_1me7jjr">
          <text>"Folder"</text>
        </outputEntry>
      </rule>
      <rule id="DecisionRule_0asffmo">
        <inputEntry id="UnaryTests_0icek0m">
          <text>"963"</text>
        </inputEntry>
        <outputEntry id="LiteralExpression_1t73n7y">
          <text>"510"</text>
        </outputEntry>
        <outputEntry id="LiteralExpression_10fha68">
          <text>"Folder"</text>
        </outputEntry>
      </rule>
    </decisionTable>
  </decision>
  <decision id="Decision_1auni04" name="deneme">
    <informationRequirement id="InformationRequirement_0bvqi2m">
      <requiredDecision href="#Decision_0aglil2" />
    </informationRequirement>
    <decisionTable id="DecisionTable_0denelm">
      <input id="InputClause_0t9nrtj" label="folderId">
        <inputExpression id="LiteralExpression_07gq1cz" typeRef="string">
          <text>identifier</text>
        </inputExpression>
      </input>
      <input id="InputClause_1s8a7be" label="folderLabel">
        <inputExpression id="LiteralExpression_0uieyf0" typeRef="string">
          <text>label</text>
        </inputExpression>
      </input>
      <output id="OutputClause_0i88gb1" label="deneme" name="deneme" typeRef="string" />
      <rule id="DecisionRule_0dqardd">
        <inputEntry id="UnaryTests_00afemw">
          <text>"508"</text>
        </inputEntry>
        <inputEntry id="UnaryTests_0yu1u3d">
          <text>"Folder"</text>
        </inputEntry>
        <outputEntry id="LiteralExpression_0zixm7u">
          <text>"123"</text>
        </outputEntry>
      </rule>
      <rule id="DecisionRule_10aacco">
        <inputEntry id="UnaryTests_0n7fj9g">
          <text>"510"</text>
        </inputEntry>
        <inputEntry id="UnaryTests_11gbe7x">
          <text>"Folder"</text>
        </inputEntry>
        <outputEntry id="LiteralExpression_1le0aqu">
          <text>"456"</text>
        </outputEntry>
      </rule>
    </decisionTable>
  </decision>
  <dmndi:DMNDI>
    <dmndi:DMNDiagram id="DMNDiagram_05sfxgt">
      <dmndi:DMNShape id="DMNShape_1pi8h7o" dmnElementRef="InputData_12t6q7u">
        <dc:Bounds height="45" width="125" x="167" y="257" />
      </dmndi:DMNShape>
      <dmndi:DMNEdge id="DMNEdge_1yqy6ke" dmnElementRef="InformationRequirement_12byzg0">
        <di:waypoint x="230" y="257" />
        <di:waypoint x="400" y="180" />
        <di:waypoint x="400" y="160" />
      </dmndi:DMNEdge>
      <dmndi:DMNShape id="DMNShape_1v4d7xe" dmnElementRef="Decision_0aglil2">
        <dc:Bounds height="80" width="180" x="310" y="80" />
      </dmndi:DMNShape>
      <dmndi:DMNShape id="DMNShape_09dybai" dmnElementRef="Decision_1auni04">
        <dc:Bounds height="80" width="180" x="600" y="80" />
      </dmndi:DMNShape>
      <dmndi:DMNEdge id="DMNEdge_0pdk584" dmnElementRef="InformationRequirement_0bvqi2m">
        <di:waypoint x="490" y="120" />
        <di:waypoint x="580" y="120" />
        <di:waypoint x="600" y="120" />
      </dmndi:DMNEdge>
    </dmndi:DMNDiagram>
  </dmndi:DMNDI>
</definitions>
`;