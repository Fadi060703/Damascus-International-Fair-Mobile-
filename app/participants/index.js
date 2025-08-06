import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Modal, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { fetchCategories } from '../../src/services/categoryService';
import { fetchParticipantDetails, fetchParticipants } from '../../src/services/participantsService';
const API_BASE_URL = 'http://192.168.1.7:8000/api';

export default function ParticipantsScreen() {
  const [activeTab, setActiveTab] = useState('alphabetical');
  const [activeType, setActiveType] = useState('all');
  const [showDropdown, setShowDropdown] = useState(false);
  const [participants, setParticipants] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedParticipant, setSelectedParticipant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);

  // Fetch participants and categories on component mount
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [participantsData, categoriesData] = await Promise.all([
          fetchParticipants(),
          fetchCategories()
        ]);
        setParticipants(participantsData);
        setCategories(categoriesData);
      } catch (error) {
        console.error('Failed to load data:', error);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  // Fetch participant details
  const loadParticipantDetails = async (id) => {
    try {
      setDetailLoading(true);
      const details = await fetchParticipantDetails(id);
      setSelectedParticipant(details);
    } catch (error) {
      console.error('Failed to load participant details:', error);
    } finally {
      setDetailLoading(false);
    }
  };

  // Filter participants based on active type
  const filteredParticipants = activeType === 'all' 
    ? participants 
    : participants.filter(p => p.category === parseInt(activeType));

  // Sort alphabetically
  const sortedParticipants = [...filteredParticipants].sort((a, b) => 
    a.name.localeCompare(b.name)
  );

  // Get current category label
  const currentTypeLabel = categories.find(c => c.id === parseInt(activeType))?.name || 'All Types';

  // Get category name by ID
  const getCategoryName = (categoryId) => {
    return categories.find(c => c.id === categoryId)?.name || 'Unknown';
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
      {/* Top Navigation Bar */}
      <View style={styles.navBar}>
        <TouchableOpacity 
          style={[styles.navButton, activeTab === 'alphabetical' && styles.activeNavButton]}
          onPress={() => setActiveTab('alphabetical')}
        >
          <Text style={styles.navButtonText}>A-Z</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={[styles.navButton, activeTab === 'type' && styles.activeNavButton]}
          onPress={() => setActiveTab('type')}
        >
          <Text style={styles.navButtonText}>By Type</Text>
        </TouchableOpacity>
      </View>

      {/* Content Area */}
      {activeTab === 'alphabetical' ? (
        <ScrollView style={styles.listContainer}>
          {sortedParticipants.map((participant) => (
            <TouchableOpacity
              key={participant.id}
              style={styles.listItem}
onPress={() => loadParticipantDetails(participant.id)}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                {participant.logo && (
                  <Image 
                    source={{ uri: `http://192.168.1.7:8000${participant.logo}` }}
                    style={styles.logo}
                  />
                )}
                <Text style={styles.participantName}>{participant.name}</Text>
              </View>
              <Text style={styles.participantType}>
                {getCategoryName(participant.category)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      ) : (
        <View style={styles.typeContainer}>
          {/* Dropdown Trigger */}
          <TouchableOpacity 
            style={styles.dropdownTrigger}
            onPress={() => setShowDropdown(true)}
          >
            <Text style={styles.dropdownTriggerText}>{currentTypeLabel}</Text>
            <Text style={styles.dropdownArrow}>▼</Text>
          </TouchableOpacity>

          {/* Participants List */}
          <ScrollView style={styles.listContainer}>
            {filteredParticipants.map((participant) => (
              <TouchableOpacity
                key={participant.id}
                style={styles.listItem}
onPress={() => loadParticipantDetails(participant.id)}
              >
                <Text style={styles.participantName}>{participant.name}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {/* Dropdown Modal */}
          <Modal
            visible={showDropdown}
            transparent={true}
            animationType="fade"
            onRequestClose={() => setShowDropdown(false)}
          >
            <TouchableOpacity 
              style={styles.dropdownOverlay}
              activeOpacity={1}
              onPress={() => setShowDropdown(false)}
            >
              <View style={styles.dropdownMenu}>
                <TouchableOpacity
                  style={[styles.dropdownItem, activeType === 'all' && styles.dropdownItemActive]}
                  onPress={() => {
                    setActiveType('all');
                    setShowDropdown(false);
                  }}
                >
                  <Text style={[styles.dropdownItemText, activeType === 'all' && styles.dropdownItemTextActive]}>
                    All Types
                  </Text>
                </TouchableOpacity>
                {categories.map((category) => (
                  <TouchableOpacity
                    key={category.id}
                    style={[styles.dropdownItem, activeType === category.id.toString() && styles.dropdownItemActive]}
                    onPress={() => {
                      setActiveType(category.id.toString());
                      setShowDropdown(false);
                    }}
                  >
                    <Text style={[styles.dropdownItemText, activeType === category.id.toString() && styles.dropdownItemTextActive]}>
                      {category.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </TouchableOpacity>
          </Modal>
        </View>
      )}

      {/* Participant Detail Modal */}
      <Modal
        visible={!!selectedParticipant}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setSelectedParticipant(null)}
      >
        <View style={styles.detailModalContainer}>
          <View style={styles.detailModal}>
            {detailLoading ? (
              <ActivityIndicator size="large" color="#068d8c" />
            ) : (
              <>
                <TouchableOpacity 
                  style={styles.closeButton}
                  onPress={() => setSelectedParticipant(null)}
                >
                  <Text style={styles.closeButtonText}>×</Text>
                </TouchableOpacity>
                
                {selectedParticipant?.logo && (
                  <Image 
                    source={{ uri: `http://192.168.1.7:8000${selectedParticipant.logo}` }}
                    style={styles.detailLogo}
                  />
                )}
                
                <Text style={styles.detailName}>{selectedParticipant?.name}</Text>
                <Text style={styles.detailCategory}>
                  {getCategoryName(selectedParticipant?.category)}
                </Text>
                
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Description:</Text>
                  <Text style={styles.detailText}>{selectedParticipant?.description}</Text>
                </View>
                
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Contact:</Text>
                  <Text style={styles.detailText}>{selectedParticipant?.phoneNumber}</Text>
                  <Text style={styles.detailText}>{selectedParticipant?.email}</Text>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fbff',
  },
navBar: {
  flexDirection: 'row',
  backgroundColor: '#068d8c',
  paddingTop: 35,
  paddingBottom: 20,
  paddingHorizontal: 20,
  alignItems: 'center',
  justifyContent: 'space-between',
  borderBottomWidth: 0.5,
  borderBottomColor: 'rgba(255,255,255,0.2)',
  shadowColor: '#000',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.1,
  shadowRadius: 12,
  elevation: 10,
},
navButton: {
  alignItems: 'center',
  paddingVertical: 8,
  paddingHorizontal: 12,
  borderRadius: 20,
  backgroundColor: 'rgba(255,255,255,0.1)',
},
  activeNavButton: {
  backgroundColor: 'rgba(255,255,255,0.2)',

  },
  navButtonText: {
  color: 'white',
  fontWeight: '600',
  fontSize: 14,
  letterSpacing: 0.5,
  textTransform: 'uppercase',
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  participantName: {
    fontSize: 16,
    color: '#333',
  },
  participantType: {
    fontSize: 14,
    color: '#666',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 10,
  },
  typeContainer: {
    flex: 1,
  },
  dropdownTrigger: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 15,
    margin: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  dropdownTriggerText: {
    fontSize: 16,
    color: '#333',
  },
  dropdownArrow: {
    fontSize: 12,
    color: '#666',
  },
  dropdownOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  dropdownMenu: {
    backgroundColor: 'white',
    borderRadius: 8,
    paddingVertical: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  dropdownItem: {
    paddingVertical: 12,
    paddingHorizontal: 20,
  },
  dropdownItemActive: {
    backgroundColor: '#f0f7ff',
  },
  dropdownItemText: {
    fontSize: 16,
    color: '#333',
  },
  dropdownItemTextActive: {
    color: '#0085FF',
    fontWeight: 'bold',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fbff',
  },
  logo: {
    width: 40,
    height: 40,
    marginRight: 10,
    borderRadius: 20,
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
  detailCategory: {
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