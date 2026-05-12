import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, Search, ShoppingBag, User, FileText } from 'lucide-react-native';
import { COLORS } from '../styles/theme';
import { TouchableOpacity, Platform, Alert } from 'react-native';

// Screens
import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import ExploreOpportunitiesScreen from '../screens/ExploreOpportunitiesScreen';
import JobListScreen from '../screens/JobListScreen';
import MarketplaceScreen from '../screens/MarketplaceScreen';
import MyProfileScreen from '../screens/MyProfileScreen';
import JobDetailsScreen from '../screens/JobDetailsScreen';
import TenderListScreen from '../screens/TenderListScreen';
import TenderDetailsScreen from '../screens/TenderDetailsScreen';
import OpportunityDetailsScreen from '../screens/OpportunityDetailsScreen';
import ServiceDetailsScreen from '../screens/ServiceDetailsScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const MainTabs = () => (
  <Tab.Navigator
    screenOptions={{
      tabBarActiveTintColor: COLORS.primary,
      tabBarInactiveTintColor: COLORS.secondary,
      tabBarStyle: {
        height: 65,
        paddingBottom: 8,
        paddingTop: 8,
        backgroundColor: '#ffffff',
        borderTopWidth: 1,
        borderTopColor: COLORS.outlineVariant + '4D',
        elevation: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
      },
      tabBarLabelStyle: {
        fontSize: 10,
        fontWeight: '800',
        textTransform: 'uppercase',
      },
      headerShown: false,
    }}
  >
    <Tab.Screen 
      name="Home" 
      component={HomeScreen} 
      options={{
        tabBarIcon: ({ color }) => <Home size={24} color={color} />,
      }}
    />
    <Tab.Screen 
      name="Explore" 
      component={ExploreOpportunitiesScreen} 
      options={{
        tabBarIcon: ({ color }) => <Search size={24} color={color} />,
      }}
    />
    <Tab.Screen 
      name="Store" 
      component={MarketplaceScreen} 
      options={{
        tabBarIcon: ({ color }) => <ShoppingBag size={24} color={color} />,
      }}
    />
    <Tab.Screen 
      name="Tenders" 
      component={TenderListScreen} 
      options={{
        tabBarIcon: ({ color }) => <FileText size={24} color={color} />,
      }}
    />
    <Tab.Screen 
      name="Profile" 
      component={MyProfileScreen} 
      options={{
        tabBarIcon: ({ color }) => <User size={24} color={color} />,
      }}
    />
  </Tab.Navigator>
);

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen name="JobList" component={JobListScreen} />
        <Stack.Screen name="JobDetails" component={JobDetailsScreen} />
        <Stack.Screen name="TenderList" component={TenderListScreen} />
        <Stack.Screen name="TenderDetails" component={TenderDetailsScreen} />
        <Stack.Screen name="OpportunityDetails" component={OpportunityDetailsScreen} />
        <Stack.Screen name="ServiceDetails" component={ServiceDetailsScreen} />
        {/* Add more detail screens here */}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
