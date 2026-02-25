import React, { useState, useCallback, useRef } from 'react';
import { AutoComplete } from 'primereact/autocomplete';
import { Card } from 'primereact/card';
import { Tag } from 'primereact/tag';
import { Skeleton } from 'primereact/skeleton';
import { Message } from 'primereact/message';
import { Badge } from 'primereact/badge';
import axios from 'axios';
import FacilityStructureService from '@services/facilitystructure';

interface SpaceSearchResult {
  space?: {
    name?: string;
    code?: string;
    description?: string;
    netArea?: number | { low: number };
    grossArea?: number | { low: number };
    architecturalName?: string;
    realm?: string;
  };
  building?: {
    name?: string;
    code?: string;
  };
  block?: {
    name?: string;
    code?: string;
  };
  floor?: {
    name?: string;
    code?: string;
  };
  hierarchy?: string;
  score?: number;
  [key: string]: any; // API'den gelen diğer alanlar için
}

interface SpaceFullTextSearchProps {
  value?: SpaceSearchResult | null;
  onChange?: (space: SpaceSearchResult | null) => void;
  placeholder?: string;
  showSelectedDetails?: boolean;
}

const SpaceFullTextSearch: React.FC<SpaceFullTextSearchProps> = ({
  value = null,
  onChange,
  placeholder = "Space arayın... (örn: atölye, merkez, BLD1)",
  showSelectedDetails = true
}) => {
  const [filteredResults, setFilteredResults] = useState<SpaceSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentSearchTerm, setCurrentSearchTerm] = useState<string>('');
  const searchTimeout = useRef<NodeJS.Timeout>();

  // Helper function to safely get integer values
  const getIntValue = (val: number | { low: number } | undefined) => {
    if (typeof val === 'object' && val?.low !== undefined) {
      return val.low;
    }
    return val || 0;
  };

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
  const searchSpaces = useCallback(async (searchTerm: string) => {
    if (!searchTerm || searchTerm.length < 2) {
      setFilteredResults([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await FacilityStructureService.searchSpacesUsingFulltext(searchTerm,10,10000);

      const data = response.data;
      const results = data.results || data || [];
      
      console.log('API Response Full:', data);
      console.log('Results:', results);
      console.log('First result structure:', results[0]);
      
      setFilteredResults(results);
    } catch (err) {
      console.error('Search error:', err);
      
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
      searchSpaces(event.query);
    }, 300);
  };

  // Custom item template for dropdown
  const itemTemplate = (item: SpaceSearchResult, searchTerm: string) => {
    const score = item.score || 0;
    const scoreColor = score > 2 ? 'success' : score > 1 ? 'warning' : 'info';
    const scoreText = score > 2 ? 'Çok İyi' : score > 1 ? 'İyi' : 'Kısmi';
    const hierarchy = item.hierarchy || 'N/A';
    const spaceName = item.space?.name || 'N/A';
    const spaceCode = item.space?.code;
    const spaceDescription = item.space?.description;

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
            🏢 {highlightText(hierarchy, searchTerm)}
          </div>
          <br/>
        </div>
        
        <div style={itemStyles.details}>
          <div style={itemStyles.detailRow}>
            <span>📍 {highlightText(spaceName, searchTerm)}</span>
            {spaceCode && <Tag value={highlightText(spaceCode, searchTerm)} style={{ fontSize: '0.75em', background: '#f3f4f6', color: '#6b7280', border: '1px solid #d1d5db' }} />}
          </div>
          
          {spaceDescription && (
            <div style={itemStyles.description}>
              💬 {highlightText(spaceDescription, searchTerm)}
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
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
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
      background: '#f8f9ff',
      border: '1px solid #e0e7ff',
      borderRadius: '8px',
      padding: '20px',
      marginBottom: '25px',
    },
    tipsTitle: {
      margin: '0 0 12px 0',
      color: '#4338ca',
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
      border: '2px solid #e0e7ff',
      borderRadius: '12px',
      background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
    },
    selectedTitle: {
      color: '#4338ca',
      marginBottom: '15px',
      fontSize: '1.3em',
    },
    selectedDetails: {
      display: 'grid',
      gap: '8px',
    },
    detailRow: {
      padding: '8px 0',
      borderBottom: '1px solid #e2e8f0',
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
          <h2 style={styles.headerTitle}>🏢 Space Finder - Dropdown Demo</h2>
          <p style={styles.headerSubtitle}>Neo4j Full Text Search ile Building → Block → Floor → Space arama</p>
        </div>

        <div style={styles.searchSection}>
          <div style={styles.searchTips}>
            <h4 style={styles.tipsTitle}>🚀 Arama Özellikleri:</h4>
            <ul style={styles.tipsList}>
              <li style={styles.tipsItem}><strong>Tam kelime:</strong> "toplantı", "test building"</li>
              <li style={styles.tipsItem}><strong>Parçalı arama:</strong> "toplan", "zemi", "tes" (3+ karakter)</li>
              <li style={styles.tipsItem}><strong>Fuzzy search:</strong> "toplanti" → "toplantı" (4+ karakter)</li>
              <li style={styles.tipsItem}><strong>Code arama:</strong> "SP001", "TB001", "FL000"</li>
            </ul>
          </div>

          <div style={styles.autocompleteWrapper}>
            <AutoComplete
              value={value}
              suggestions={filteredResults}
              completeMethod={handleSearch}
              onChange={(e) => onChange?.(e.value)}
              itemTemplate={(item) => itemTemplate(item, currentSearchTerm)}
              selectedItemTemplate={(item) => item ? `${item.hierarchy} - ${item.space?.name || ''}` : ''}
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
                <h3 style={styles.selectedTitle}>🎯 Seçilen Space</h3>
                <div style={styles.selectedDetails}>
                  <div style={styles.detailRow}>
                    <strong style={styles.detailLabel}>🏢 Hierarchy:</strong> 
                    {value.hierarchy || 'N/A'}
                  </div>
                  <div style={styles.detailRow}>
                    <strong style={styles.detailLabel}>📍 Space:</strong> 
                    {value.space?.name || 'N/A'}
                  </div>
                  {value.space?.code && (
                    <div style={styles.detailRow}>
                      <strong style={styles.detailLabel}>🏷️ Code:</strong> 
                      {value.space.code}
                    </div>
                  )}
                  {value.space?.description && (
                    <div style={styles.detailRow}>
                      <strong style={styles.detailLabel}>💬 Açıklama:</strong> 
                      {value.space.description}
                    </div>
                  )}
                  <div style={styles.detailRow}>
                    <strong style={styles.detailLabel}>📏 Net Alan:</strong> 
                    {getIntValue(value.space?.netArea)} m²
                  </div>
                  <div style={styles.detailRow}>
                    <strong style={styles.detailLabel}>📐 Brüt Alan:</strong> 
                    {getIntValue(value.space?.grossArea)} m²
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

export default SpaceFullTextSearch;
export type { SpaceSearchResult };