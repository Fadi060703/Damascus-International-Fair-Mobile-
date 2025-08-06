import { useNavigation } from 'expo-router';
import { Dimensions, Image, StyleSheet, View } from 'react-native';
import ImageButton from '../components/third-party/ImageButton';

export default function HomeScreen() {
  const { width } = Dimensions.get('window');
  const buttonSize = width * 0.4;
  const navigation = useNavigation()  
  const headerImage = require('../assets/myImages/home/text.png');
  const footerImage = require('../assets/myImages/home/logo.png'); // Add your footer image path
  
  const buttonData = [
    { image: require('../assets/myImages/home/icons8-employee-96.png'), text: 'Participants' , screenName:"participants/index" },
    { image: require('../assets/myImages/home/news.png'), text: 'News' ,screenName:"news/index"},
    { image: require('../assets/myImages/home/icons8-discount-96.png'), text: 'Offers' , screenName : "offers/index"},
    { image: require('../assets/myImages/home/map.png'), text: 'Maps' , screenName : "maps/index" } ,
  ];

  return (
    <View style={styles.container}>
      {/* Header Image */}
      <Image 
        source={headerImage}
        style={styles.headerImage}
        resizeMode="cover"
      />
      {/* Buttons Grid */}
      <View style={styles.gridContainer}>
        {buttonData.map((item, index) => (
          <View key={index} style={[styles.buttonWrapper, { width: buttonSize }]}>
            <ImageButton
              imageSource={item.image}
              text={item.text}
              onPress={() => navigation.navigate(item.screenName)}
            />
          </View>
        ))}
      </View>
      
      {/* Centered Footer Image */}
      <View style={styles.footerContainer}>
        <Image 
          source={footerImage}
          style={styles.footerImage}
          resizeMode="contain"
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffffff',
  },
  headerImage: {
    width: '100%',
    height: 200,
    marginTop: 50
  },
  headerOverlay: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingVertical: 10,
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 5,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    padding: 20,
    paddingTop: 30,
    marginTop: 20,
    backgroundColor: '#ffffffff',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    flexGrow: 1,
  },
  buttonWrapper: {
    backgroundColor: 'white',
    borderRadius: 16,
    marginBottom: 20,
    shadowColor: '#2e1c1cff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 5,
    padding: 15,
  },
  footerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    paddingBottom: 30,
  },
  footerImage: {
    width: '80%',
    height: 150,
    maxWidth: 300,
    marginBottom: 50
  },
});