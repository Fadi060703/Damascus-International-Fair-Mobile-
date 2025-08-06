import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { fetchArticleDetails, fetchNewsArticles } from '../../src/services/newsService';

export default function NewsScreen({ navigation }) {
  const [newsArticles, setNewsArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [articleDetails, setArticleDetails] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    const loadNews = async () => {
      setLoading(true);
      const articles = await fetchNewsArticles();
      setNewsArticles(articles);
      setLoading(false);
    };
    loadNews();
  }, []);

  const handleArticlePress = async (article) => {
    setDetailLoading(true);
    setSelectedArticle(article);
    const details = await fetchArticleDetails(article.id);
    setArticleDetails(details);
    setDetailLoading(false);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Expo News</Text>
      
      <ScrollView style={styles.articlesContainer}>
        {newsArticles.map(article => (
          <TouchableOpacity 
            key={article.id} 
            style={styles.articleCard}
            onPress={() => handleArticlePress(article)}
          >
            <View style={styles.articleTextContainer}>
              <Text style={styles.articleTitle}>{article.headline}</Text>
              <Text style={styles.articleDate}>{article.created_at}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Article Detail Modal */}
      {selectedArticle && (
        <View style={styles.detailModal}>
          <TouchableOpacity 
            style={styles.closeButton}
            onPress={() => setSelectedArticle(null)}
          >
            <Text style={styles.closeButtonText}>×</Text>
          </TouchableOpacity>
          
          {detailLoading ? (
            <ActivityIndicator size="large" color="#007AFF" />
          ) : (
            <>
              <Text style={styles.detailTitle}>{selectedArticle.headline}</Text>
              <Text style={styles.detailDate}>{selectedArticle.created_at}</Text>
              
              {articleDetails?.image && (
                <Image 
                  source={{ uri: `http://127.0.0.1:8000${articleDetails.image}` }}
                  style={styles.articleImage}
                  resizeMode="contain"
                />
              )}
              
              <Text style={styles.detailContent}>
                {articleDetails?.articleText || 'Loading content...'}
              </Text>
            </>
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    paddingTop: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#e50076',
    textAlign: 'center',
    marginBottom: 20,
    marginTop:30
  },
  articlesContainer: {
    paddingHorizontal: 15,
  },
  articleCard: {
    backgroundColor: '#ffffff', // Pure white
    borderRadius: 10,
    marginBottom: 15,
    padding: 15,
    shadowColor: '#e50076', // Use the pink as shadow
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15, // Subtle pink glow
    shadowRadius: 6,
    elevation: 5,
    borderWidth: 1,
    borderColor: '#ffe6f2', // Very light pink border
  } , 
  articleTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  articleDate: {
    fontSize: 12,
    color: '#888',
  },
  detailModal: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'white',
    padding: 20,
    zIndex: 100,
  },
  closeButton: {
    alignSelf: 'flex-end',
    padding: 10,
  },
  closeButtonText: {
    fontSize: 24,
    color: '#0085FF',
  },
  detailTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  detailDate: {
    fontSize: 14,
    color: '#888',
    marginBottom: 20,
  },
  detailContent: {
    fontSize: 16,
    lineHeight: 24,
    color: '#444',
  },
  articleImage: {
    width: '100%',
    height: 200,
    marginBottom: 20,
    borderRadius: 8,
  },
});