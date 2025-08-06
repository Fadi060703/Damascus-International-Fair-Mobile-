import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { fetchOfferDetails, fetchOffers } from '../../src/services/offersService';
import { fetchParticipantDetails } from '../../src/services/participantsService';

export default function OffersScreen() {
  const [offers, setOffers] = useState([]);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [companyDetails, setCompanyDetails] = useState(null);

  // Fetch offers and company details on component mount
  useEffect(() => {
    const loadOffers = async () => {
      try {
        setLoading(true);
        const offersData = await fetchOffers();
        
        // Fetch company details for each offer
        const offersWithCompanies = await Promise.all(
          offersData.map(async (offer) => {
            if (offer.company) {
              try {
                const company = await fetchParticipantDetails(offer.company);
                return { ...offer, companyName: company.name };
              } catch (error) {
                console.error('Failed to load company details:', error);
                return { ...offer, companyName: 'Unknown Company' };
              }
            }
            return { ...offer, companyName: 'No company' };
          })
        );
        
        setOffers(offersWithCompanies);
      } catch (error) {
        console.error('Failed to load offers:', error);
      } finally {
        setLoading(false);
      }
    };
    loadOffers();
  }, []);

  // Fetch offer and company details for modal
  const loadOfferDetails = async (id) => {
    try {
      setDetailLoading(true);
      const offer = await fetchOfferDetails(id);
      setSelectedOffer(offer);
      
      if (offer?.company) {
        const company = await fetchParticipantDetails(offer.company);
        setCompanyDetails(company);
      }
    } catch (error) {
      console.error('Failed to load offer details:', error);
    } finally {
      setDetailLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#068d8c" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
    <Text style={styles.header}>Expo Offers</Text>
      {/* Offers List */}
      <ScrollView style={styles.listContainer}>
        {offers.map((offer) => (
          <TouchableOpacity
            key={offer.id}
            style={styles.listItem}
            onPress={() => loadOfferDetails(offer.id)}
          >
            <Text style={styles.offerName}>{offer.name}</Text>
            <Text style={styles.companyName}>
              {offer.companyName}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Offer Detail Modal */}
      <Modal
        visible={!!selectedOffer}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setSelectedOffer(null)}
      >
        <View style={styles.detailModalContainer}>
          <View style={styles.detailModal}>
            {detailLoading ? (
              <ActivityIndicator size="large" color="#068d8c" />
            ) : (
              <>
                <TouchableOpacity 
                  style={styles.closeButton}
                  onPress={() => setSelectedOffer(null)}
                >
                  <Text style={styles.closeButtonText}>×</Text>
                </TouchableOpacity>
                
                {companyDetails?.logo && (
                  <Image 
                    source={{ uri: `http://192.168.1.7:8000${companyDetails.logo}` }}
                    style={styles.detailLogo}
                  />
                )}
                
                <Text style={styles.detailName}>{selectedOffer?.name}</Text>
                {companyDetails && (
                  <Text style={styles.detailCompany}>
                    By: {companyDetails.name}
                  </Text>
                )}
                
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Offer Details:</Text>
                  <Text style={styles.detailText}>{selectedOffer?.description}</Text>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

// Keep your existing styles
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fbff',
  },
    header: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FBBC05',
    textAlign: 'center',
    marginBottom: 20,
    marginTop:50
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fbff',
  },
  listContainer: {
    flex: 1,
    padding: 15,
  },
  listItem: {
    backgroundColor: 'white',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  offerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 5,
  },
  companyName: {
    fontSize: 14,
    color: '#666',
  },
  detailModalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  detailModal: {
    width: '90%',
    backgroundColor: 'white',
    borderRadius: 10,
    padding: 20,
    maxHeight: '80%',
  },
  detailLogo: {
    width: 80,
    height: 80,
    alignSelf: 'center',
    borderRadius: 40,
    marginBottom: 15,
  },
  detailName: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 5,
    color: '#333',
  },
  detailCompany: {
    fontSize: 16,
    textAlign: 'center',
    color: '#068d8c',
    marginBottom: 20,
  },
  detailSection: {
    marginBottom: 15,
  },
  detailLabel: {
    fontWeight: 'bold',
    color: '#068d8c',
    marginBottom: 5,
  },
  detailText: {
    fontSize: 16,
    color: '#555',
    lineHeight: 24,
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    padding: 10,
    zIndex: 1,
  },
  closeButtonText: {
    fontSize: 24,
    color: '#068d8c',
  },
});