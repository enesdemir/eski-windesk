import React, { useState } from 'react';
import SpaceFullTextSearch, { SpaceSearchResult } from './components/SpaceFullTextSearch';
import IssueRequestTypeFullTextSearch, { IssueRequestTypeSearchResult } from './components/IssueRequestTypeFullTextSearch';
import { Card } from 'primereact/card';
import { Button } from 'primereact/button';
import { Divider } from 'primereact/divider';

const FullTextSearchDemo = () => {
  const [selectedSpace, setSelectedSpace] = useState<SpaceSearchResult | null>(null);
  const [selectedIssueRequestType, setSelectedIssueRequestType] = useState<IssueRequestTypeSearchResult | null>(null);

  const clearSelection = () => {
    setSelectedSpace(null);
    setSelectedIssueRequestType(null);
  };

  const styles = {
    container: {
      maxWidth: '1400px',
      margin: '0 auto',
      padding: '20px',
    },
    demoSection: {
      marginTop: '30px',
    },
    demoCard: {
      background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
      border: '2px solid #cbd5e1',
      borderRadius: '15px',
    },
    sectionTitle: {
      color: '#374151',
      fontSize: '1.4em',
      marginBottom: '20px',
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
    },
    valueDisplay: {
      background: '#f1f5f9',
      border: '1px solid #cbd5e1',
      borderRadius: '8px',
      padding: '15px',
      fontFamily: 'monospace',
      fontSize: '0.9em',
      maxHeight: '300px',
      overflow: 'auto',
    },
    noSelection: {
      color: '#6b7280',
      fontStyle: 'italic',
      textAlign: 'center' as const,
      padding: '20px',
    },
    exampleSection: {
      marginTop: '20px',
    },
    exampleTitle: {
      color: '#4338ca',
      fontSize: '1.1em',
      marginBottom: '10px',
    },
    exampleCode: {
      background: '#1e293b',
      color: '#e2e8f0',
      padding: '15px',
      borderRadius: '8px',
      fontFamily: 'monospace',
      fontSize: '0.85em',
      overflow: 'auto',
      margin: 0,
    },
  };

  return (
    <div style={styles.container}>
      {/* Ana Component */}
      <SpaceFullTextSearch
        value={selectedSpace}
        onChange={setSelectedSpace}
        placeholder="🔍 Space arayın... (component reusable olarak kullanılıyor)"
        showSelectedDetails={false}
      />

      <Divider />

      {/* IssueRequestType Component */}
      <IssueRequestTypeFullTextSearch
        value={selectedIssueRequestType}
        onChange={setSelectedIssueRequestType}
        placeholder="🎫 IssueRequestType arayın... (fault, electric, arıza, elektrik)"
        showSelectedDetails={false}
      />

      <Divider />

      {/* Demo Section */}
      <div style={styles.demoSection}>
        <Card style={styles.demoCard}>
          <div style={styles.sectionTitle}>
            📊 Demo: Seçilen Values
            {(selectedSpace || selectedIssueRequestType) && (
              <Button 
                label="Tümünü Temizle" 
                icon="pi pi-times" 
                severity="secondary" 
                size="small"
                onClick={clearSelection}
              />
            )}
          </div>

          {/* Space Demo */}
          <div style={{ marginBottom: '30px' }}>
            <h3 style={{ color: '#667eea', marginBottom: '15px', borderBottom: '2px solid #e0e7ff', paddingBottom: '8px' }}>
              🏢 Space Selection
            </h3>
            {selectedSpace ? (
              <div>
                <h4 style={{ color: '#059669', marginBottom: '15px' }}>
                  ✅ Seçilen Space: {selectedSpace.space?.name}
                </h4>
                <div style={styles.valueDisplay}>
                  <pre>{JSON.stringify(selectedSpace, null, 2)}</pre>
                </div>
              </div>
            ) : (
              <div style={styles.noSelection}>
                👆 Yukarıdan bir space seçin ve burada JSON değerini görün
              </div>
            )}
          </div>

          {/* IssueRequestType Demo */}
          <div>
            <h3 style={{ color: '#d97706', marginBottom: '15px', borderBottom: '2px solid #fed7aa', paddingBottom: '8px' }}>
              🎫 IssueRequestType Selection
            </h3>
            {selectedIssueRequestType ? (
              <div>
                <h4 style={{ color: '#059669', marginBottom: '15px' }}>
                  ✅ Seçilen IssueRequestType: {selectedIssueRequestType.issueRequestType?.name}
                </h4>
                <div style={styles.valueDisplay}>
                  <pre>{JSON.stringify(selectedIssueRequestType, null, 2)}</pre>
                </div>
              </div>
            ) : (
              <div style={styles.noSelection}>
                👆 Yukarıdan bir IssueRequestType seçin ve burada JSON değerini görün
              </div>
            )}
          </div>

          {/* Usage Example */}
          <div style={styles.exampleSection}>
            <div style={styles.exampleTitle}>💡 Kullanım Örnekleri</div>
            
            {/* Space Example */}
            <div style={{ marginBottom: '30px', background: '#f8fafc', padding: '20px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <h4 style={{ color: '#667eea', marginBottom: '15px' }}>🏢 Space Component</h4>
              
              <div style={{ marginBottom: '15px' }}>
                <div style={{ ...styles.exampleTitle, fontSize: '0.95em', color: '#6b7280', marginBottom: '8px' }}>
                  📋 Import & State
                </div>
                <div style={styles.exampleCode}>
                  <pre style={{ margin: 0, fontFamily: 'inherit', fontSize: 'inherit' }}>{`import { useState } from 'react';
import SpaceFullTextSearch, { SpaceSearchResult } from './components/SpaceFullTextSearch';

const [selectedSpace, setSelectedSpace] = useState<SpaceSearchResult | null>(null);`}</pre>
                </div>
              </div>

              <div style={{ marginBottom: '15px' }}>
                <div style={{ ...styles.exampleTitle, fontSize: '0.95em', color: '#6b7280', marginBottom: '8px' }}>
                  🎯 Component Kullanımı
                </div>
                <div style={styles.exampleCode}>
                  <pre style={{ margin: 0, fontFamily: 'inherit', fontSize: 'inherit' }}>{`<SpaceFullTextSearch
  value={selectedSpace}
  onChange={setSelectedSpace}
  placeholder="Space arayın..."
  showSelectedDetails={false}
/>`}</pre>
                </div>
              </div>

              <div>
                <div style={{ ...styles.exampleTitle, fontSize: '0.95em', color: '#6b7280', marginBottom: '8px' }}>
                  📊 Değer Kullanımı
                </div>
                <div style={styles.exampleCode}>
                  <pre style={{ margin: 0, fontFamily: 'inherit', fontSize: 'inherit' }}>{`const spaceName = selectedSpace?.space?.name;
const spaceCode = selectedSpace?.space?.code;
const hierarchy = selectedSpace?.hierarchy;`}</pre>
                </div>
              </div>
            </div>

            {/* IssueRequestType Example */}
            <div style={{ background: '#fffbeb', padding: '20px', borderRadius: '8px', border: '1px solid #fed7aa' }}>
              <h4 style={{ color: '#d97706', marginBottom: '15px' }}>🎫 IssueRequestType Component</h4>
              
              <div style={{ marginBottom: '15px' }}>
                <div style={{ ...styles.exampleTitle, fontSize: '0.95em', color: '#6b7280', marginBottom: '8px' }}>
                  📋 Import & State
                </div>
                <div style={styles.exampleCode}>
                  <pre style={{ margin: 0, fontFamily: 'inherit', fontSize: 'inherit' }}>{`import { useState } from 'react';
import IssueRequestTypeFullTextSearch, { IssueRequestTypeSearchResult } from './components/IssueRequestTypeFullTextSearch';

const [selectedIssueRequestType, setSelectedIssueRequestType] = useState<IssueRequestTypeSearchResult | null>(null);`}</pre>
                </div>
              </div>

              <div style={{ marginBottom: '15px' }}>
                <div style={{ ...styles.exampleTitle, fontSize: '0.95em', color: '#6b7280', marginBottom: '8px' }}>
                  🎯 Component Kullanımı
                </div>
                <div style={styles.exampleCode}>
                  <pre style={{ margin: 0, fontFamily: 'inherit', fontSize: 'inherit' }}>{`<IssueRequestTypeFullTextSearch
  value={selectedIssueRequestType}
  onChange={setSelectedIssueRequestType}
  placeholder="IssueRequestType arayın..."
  showSelectedDetails={false}
/>`}</pre>
                </div>
              </div>

              <div>
                <div style={{ ...styles.exampleTitle, fontSize: '0.95em', color: '#6b7280', marginBottom: '8px' }}>
                  📊 Değer Kullanımı
                </div>
                <div style={styles.exampleCode}>
                  <pre style={{ margin: 0, fontFamily: 'inherit', fontSize: 'inherit' }}>{`const typeName = selectedIssueRequestType?.issueRequestType?.name;
const typeCode = selectedIssueRequestType?.issueRequestType?.code;
const hierarchy = selectedIssueRequestType?.hierarchy;
const language = selectedIssueRequestType?.issueRequestType?.language;`}</pre>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default FullTextSearchDemo;