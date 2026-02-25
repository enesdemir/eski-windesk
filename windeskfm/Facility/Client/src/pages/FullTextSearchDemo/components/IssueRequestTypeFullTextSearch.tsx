import React, { useState, useCallback, useRef } from 'react';
import { AutoComplete } from 'primereact/autocomplete';
import { Card } from 'primereact/card';
import { Tag } from 'primereact/tag';
import { Skeleton } from 'primereact/skeleton';
import { Message } from 'primereact/message';
import { Badge } from 'primereact/badge';
import axios from 'axios';
import WorkOrderClassificationService from '@services/workorderclassifications';

interface IssueRequestTypeSearchResult {
  issueRequestType?: {
    name?: string;
    code?: string;
    description?: string;
    language?: string;
    realm?: string;
    id?: number;
    labels?: string[];
  };
  parentType?: {
    name?: string;
    code?: string;
    id?: number;
    labels?: string[];
  };
  hierarchy?: string;
  score?: number;
  [key: string]: any; // API'den gelen diğer alanlar için
}

interface IssueRequestTypeFullTextSearchProps {
  value?: IssueRequestTypeSearchResult | null;
  onChange?: (issueRequestType: IssueRequestTypeSearchResult | null) => void;
  placeholder?: string;
  showSelectedDetails?: boolean;
}

const IssueRequestTypeFullTextSearch: React.FC<IssueRequestTypeFullTextSearchProps> = ({
  value = null,
  onChange,
  placeholder = "IssueRequestType arayın... (örn: fault, electric, arıza, elektrik)",
  showSelectedDetails = true
}) => {
  const [filteredResults, setFilteredResults] = useState<IssueRequestTypeSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentSearchTerm, setCurrentSearchTerm] = useState<string>('');
  const searchTimeout = useRef<NodeJS.Timeout>();

  // Highlight colors for different words
  const highlightColors = [
    { background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)', color: '#92400e' },
    { background: 'linear-gradient(135deg, #ddd6fe 0%, #c4b5fd 100%)', color: '#6b21a8' },
    { background: 'linear-gradient(135deg, #bfdbfe 0%, #93c5fd 100%)', color: '#1e40af' },
    { background: 'linear-gradient(135deg, #bbf7d0 0%, #86efac 100%)', color: '#166534' },
    { background: 'linear-gradient(135deg, #fed7d7 0%, #fbb6ce 100%)', color: '#be185d' },
  ];

  // Highlight search terms in text - supports multiple words
  const highlightText = (text: string, searchTerm: string) => {
    if (!searchTerm || !text) return text;
    
    // Arama terimini kelimelere ayır ve boşlukları temizle
    const searchWords = searchTerm
      .split(/\s+/)
      .filter(word => word.length > 0)
      .map(word => word.trim());
    
    if (searchWords.length === 0) return text;
    
    // Her kelime için regex oluştur ve escape et
    const escapedWords = searchWords.map(word => 
      word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    );
    
    // Uzun kelimelerden kısa kelimelere doğru sırala (daha uzun eşleşmeler öncelikli)
    escapedWords.sort((a, b) => b.length - a.length);
    
    // Tüm kelimeleri tek bir regex'te birleştir
    const combinedRegex = new RegExp(`(${escapedWords.join('|')})`, 'gi');
    
    // Text'i split et
    const parts = text.split(combinedRegex);
    
    let highlightIndex = 0;
    
    return parts.map((part, index) => {
      // Bu part highlight edilmeli mi kontrol et
      const shouldHighlight = escapedWords.some(word => 
        new RegExp(`^${word}$`, 'i').test(part)
      );
      
      if (shouldHighlight) {
        const colorIndex = highlightIndex % highlightColors.length;
        const style = {
          background: highlightColors[colorIndex].background,
          color: highlightColors[colorIndex].color,
          fontWeight: '600',
          padding: '1px 3px',
          borderRadius: '3px',
          boxShadow: '0 1px 2px rgba(0, 0, 0, 0.1)',
        };
        highlightIndex++;
        return <span key={index} style={style}>{part}</span>;
      }
      
      return part;
    });
  };

  // API search function
  const searchIssueRequestTypes = useCallback(async (searchTerm: string) => {
    if (!searchTerm || searchTerm.length < 2) {
      setFilteredResults([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await WorkOrderClassificationService.searchIssueRequestTypesUsingFulltext(searchTerm, 10, 10000);

      const data = response.data;
      const results = data.results || data || [];
      
      console.log('IssueRequestType API Response Full:', data);
      console.log('Results:', results);
      console.log('First result structure:', results[0]);
      
      setFilteredResults(results);
    } catch (err) {
      console.error('IssueRequestType Search error:', err);
      
      // Axios error handling
      if (axios.isAxiosError(err)) {
        if (err.response) {
          // Server responded with error status
          setError(`API Hatası: ${err.response.status} - ${err.response.data?.message || err.message}`);
        } else if (err.request) {
          // Request was made but no response received
          setError('Sunucuya ulaşılamadı. Lütfen bağlantınızı kontrol edin.');
        } else {
          // Something else happened
          setError(`İstek hatası: ${err.message}`);
        }
      } else {
        setError(err instanceof Error ? err.message : 'Bilinmeyen arama hatası');
      }
      
      setFilteredResults([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounced search handler
  const handleSearch = (event: { query: string }) => {
    setCurrentSearchTerm(event.query);
    
    if (searchTimeout.current) {
      clearTimeout(searchTimeout.current);
    }

    searchTimeout.current = setTimeout(() => {
      searchIssueRequestTypes(event.query);
    }, 300);
  };

  // Custom item template for dropdown
  const itemTemplate = (item: IssueRequestTypeSearchResult, searchTerm: string) => {
    const score = item.score || 0;
    const scoreColor = score > 2 ? 'success' : score > 1 ? 'warning' : 'info';
    const scoreText = score > 2 ? 'Çok İyi' : score > 1 ? 'İyi' : 'Kısmi';
    const hierarchy = item.hierarchy || 'N/A';
    const issueRequestTypeName = item.issueRequestType?.name || 'N/A';
    const issueRequestTypeCode = item.issueRequestType?.code;
    const issueRequestTypeDescription = item.issueRequestType?.description;
    const language = item.issueRequestType?.language;

    const itemStyles = {
      item: {
        padding: '15px',
        borderBottom: '1px solid #f0f0f0',
        transition: 'all 0.2s ease',
        cursor: 'pointer',
      },
      header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '12px',
      },
      hierarchy: {
        fontSize: '1.1em',
        fontWeight: '600',
        color: '#333',
        flex: 1,
      },
      details: {
        fontSize: '0.95em',
      },
      detailRow: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        marginBottom: '8px',
        fontWeight: '500',
        color: '#444',
      },
      description: {
        marginBottom: '10px',
        fontStyle: 'italic',
        color: '#666',
        fontSize: '0.9em',
      },
      metrics: {
        display: 'flex',
        gap: '15px',
        flexWrap: 'wrap' as const,
        fontSize: '0.85em',
        color: '#666',
      },
      metric: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
      },
      scoreMetric: {
        color: '#667eea',
        fontWeight: '500',
      },
    };

    return (
      <div style={itemStyles.item}>
        <div style={itemStyles.header}>
          <div style={itemStyles.hierarchy}>
            🎫 {highlightText(hierarchy, searchTerm)}
          </div>
          <Badge value={`Score: ${score.toFixed(2)}`} severity={scoreColor} style={{ fontSize: '0.7em' }} />
        </div>
        
        <div style={itemStyles.details}>
          <div style={itemStyles.detailRow}>
            <span>📋 {highlightText(issueRequestTypeName, searchTerm)}</span>
            {issueRequestTypeCode && <Tag value={highlightText(issueRequestTypeCode, searchTerm)} style={{ fontSize: '0.75em', background: '#f3f4f6', color: '#6b7280', border: '1px solid #d1d5db' }} />}
            {language && <Tag value={language.toUpperCase()} style={{ fontSize: '0.65em', background: '#e0e7ff', color: '#4338ca', border: '1px solid #c7d2fe' }} />}
          </div>
          
          {issueRequestTypeDescription && (
            <div style={itemStyles.description}>
              💬 {highlightText(issueRequestTypeDescription, searchTerm)}
            </div>
          )}
        </div>
      </div>
    );
  };

  // Inline styles
  const styles = {
    container: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '20px',
    },
    card: {
      borderRadius: '15px',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
      overflow: 'hidden',
    },
    cardHeader: {
      textAlign: 'center' as const,
      background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
      color: 'white',
      padding: '30px',
      margin: '-1rem -1rem 2rem -1rem',
    },
    headerTitle: {
      fontSize: '2.2em',
      marginBottom: '10px',
      fontWeight: '600',
    },
    headerSubtitle: {
      fontSize: '1.1em',
      opacity: 0.95,
      margin: 0,
    },
    searchSection: {
      padding: '0 10px',
    },
    searchTips: {
      background: '#fffbeb',
      border: '1px solid #fed7aa',
      borderRadius: '8px',
      padding: '20px',
      marginBottom: '25px',
    },
    tipsTitle: {
      margin: '0 0 12px 0',
      color: '#d97706',
      fontSize: '1.1em',
    },
    tipsList: {
      margin: 0,
      paddingLeft: '20px',
    },
    tipsItem: {
      marginBottom: '8px',
      fontSize: '0.95em',
      lineHeight: 1.4,
    },
    autocompleteWrapper: {
      marginBottom: '25px',
    },
    selectedCard: {
      marginTop: '25px',
      border: '2px solid #fed7aa',
      borderRadius: '12px',
      background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
    },
    selectedTitle: {
      color: '#d97706',
      marginBottom: '15px',
      fontSize: '1.3em',
    },
    selectedDetails: {
      display: 'grid',
      gap: '8px',
    },
    detailRow: {
      padding: '8px 0',
      borderBottom: '1px solid #fed7aa',
      fontSize: '0.95em',
    },
    detailLabel: {
      color: '#374151',
      marginRight: '8px',
    },
  };

  return (
    <div style={styles.container}>
      <Card style={styles.card}>
        <div style={styles.cardHeader}>
          <h2 style={styles.headerTitle}>🎫 IssueRequestType Finder - Dropdown Demo</h2>
          <p style={styles.headerSubtitle}>Neo4j Full Text Search ile hiyerarşik IssueRequestType arama</p>
        </div>

        <div style={styles.searchSection}>
          <div style={styles.searchTips}>
            <h4 style={styles.tipsTitle}>🚀 Arama Özellikleri:</h4>
            <ul style={styles.tipsList}>
              <li style={styles.tipsItem}><strong>Tam kelime:</strong> "fault", "electric", "arıza", "elektrik"</li>
              <li style={styles.tipsItem}><strong>Parçalı arama:</strong> "fau", "ele", "arı" (3+ karakter)</li>
              <li style={styles.tipsItem}><strong>Fuzzy search:</strong> "fault" → "falt" (4+ karakter)</li>
              <li style={styles.tipsItem}><strong>Code arama:</strong> "1_0", "2_1", "3_2"</li>
              <li style={styles.tipsItem}><strong>Hiyerarşik:</strong> Parent → Child ilişkilerini destekler</li>
            </ul>
          </div>

          <div style={styles.autocompleteWrapper}>
            <AutoComplete
              value={value}
              suggestions={filteredResults}
              completeMethod={handleSearch}
              onChange={(e) => onChange?.(e.value)}
              itemTemplate={(item) => itemTemplate(item, currentSearchTerm)}
              selectedItemTemplate={(item) => item ? `${item.hierarchy} - ${item.issueRequestType?.name || ''}` : ''}
              placeholder={placeholder}
              field="hierarchy"
              dropdown
              forceSelection={false}
              dropdownMode="current"
              showEmptyMessage
              emptyMessage="Sonuç bulunamadı. En az 3 karakter girin."
              delay={300}
              style={{ width: '100%' }}
            />
          </div>

          {error && (
            <Message severity="error" text={error} style={{ marginTop: '15px' }} />
          )}

          {showSelectedDetails && value && (
            <Card style={styles.selectedCard}>
              <div>
                <h3 style={styles.selectedTitle}>🎯 Seçilen IssueRequestType</h3>
                <div style={styles.selectedDetails}>
                  <div style={styles.detailRow}>
                    <strong style={styles.detailLabel}>🎫 Hierarchy:</strong> 
                    {value.hierarchy || 'N/A'}
                  </div>
                  <div style={styles.detailRow}>
                    <strong style={styles.detailLabel}>📋 Name:</strong> 
                    {value.issueRequestType?.name || 'N/A'}
                  </div>
                  {value.issueRequestType?.code && (
                    <div style={styles.detailRow}>
                      <strong style={styles.detailLabel}>🏷️ Code:</strong> 
                      {value.issueRequestType.code}
                    </div>
                  )}
                  {value.issueRequestType?.description && (
                    <div style={styles.detailRow}>
                      <strong style={styles.detailLabel}>💬 Açıklama:</strong> 
                      {value.issueRequestType.description}
                    </div>
                  )}
                  <div style={styles.detailRow}>
                    <strong style={styles.detailLabel}>🌐 Language:</strong> 
                    {value.issueRequestType?.language || 'N/A'}
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>
      </Card>
    </div>
  );
};

export default IssueRequestTypeFullTextSearch;
export type { IssueRequestTypeSearchResult }; 