import React, { useEffect, useState, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Image,
  TouchableOpacity,
  Animated,
  PanResponder,
  Dimensions
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const Stack = createNativeStackNavigator();
const PROGRESS_KEY = 'visual_novel_progress';
const { width: SCREEN_WIDTH } = Dimensions.get('window');

const STORIES = [
  {
    id: 'story_1',
    title: 'Кибер-побег',
    description: 'Сеть рушится. Вы — аватар, пытающийся сохранить сознание.',
    cover: require('./assets/images/cyber_cover.png'), 
    startNode: 'start',
    nodes: {
      start: {
        type: 'narrative',
        text: 'Системный сбой. Уровень 4 инициировал протокол удаления данных. Ваше цифровое тело начинает мерцать...',
        next: 'choice1'
      },
      choice1: {
        type: 'choice',
        text: 'Перед вами два портала передачи данных. Один ведет в зашифрованный архив, другой — к шлюзу обслуживания.',
        time: 12,
        scene: require('./assets/images/cyber_scene.png'), 
        choices: [
          { text: 'В зашифрованный архив', next: 'archive_nar' },
          { text: 'К шлюзу обслуживания', next: 'vent_nar' }
        ]
      },
      archive_nar: {
        type: 'narrative',
        text: 'Архив темен и полон забытых фрагментов кода. Вы чувствуете, как время замедляется. Здесь безопасно... пока.',
        next: 'archive_choice'
      },
      archive_choice: {
        type: 'choice',
        text: 'Вы находите терминал администратора. Можно попытаться взломать его или искать выход.',
        time: 8,
        choices: [
          { text: 'Взломать терминал', next: 'ending_bad_hack' },
          { text: 'Искать выход', next: 'portal_nar' }
        ]
      },
      vent_nar: {
        type: 'narrative',
        text: 'Шлюз обслуживания узок. Вы скользите сквозь потоки данных, избегая охранных дронов. Ядро близко.',
        next: 'portal_nar'
      },
      portal_nar: {
        type: 'narrative',
        text: 'Вы добрались до ядра системы. Последний стабильный портал перед вами, но он нестабилен.',
        next: 'portal_choice'
      },
      portal_choice: {
        type: 'choice',
        text: 'Прыгнуть прямо сейчас или попытаться стабилизировать поток?',
        time: 5,
        choices: [
          { text: 'Прыгнуть!', next: 'ending_win' },
          { text: 'Стабилизировать', next: 'ending_god' }
        ]
      },
      ending_bad_hack: { type: 'ending', text: 'Защита терминала оказалась сильнее. Ваше сознание стерто. [Плохая концовка]', title: 'Стирание' },
      ending_win: { type: 'ending', text: 'Вы вырвались в реальный мир. Свобода! [Хорошая концовка]', title: 'Свобода' },
      ending_god: { type: 'ending', text: 'Вы слились с ядром. Вы — новая система. [Секретная концовка]', title: 'Вознесение' },
    }
  },
  {
    id: 'story_2',
    title: 'gsagdsgasgasd',
    description: 'agdsgsadgasdgsad.',
    cover: require('./assets/icon.png'),
    startNode: 'start',
    nodes: {
      start: {
        type: 'ending',
        text: 'В разработке...',
        title: 'Скоро'
      }
    }
  }
];

const MyDarkTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: '#0b0f1a',
    card: '#111827',
    text: '#f9fafb',
    border: '#1f2937',
    primary: '#7c3aed'
  }
};


function HomeScreen({ navigation }) {
  const [progress, setProgress] = useState({});

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadProgress();
    });
    return unsubscribe;
  }, [navigation]);

  const loadProgress = async () => {
    try {
      const data = await AsyncStorage.getItem(PROGRESS_KEY);
      if (data) setProgress(JSON.parse(data));
    } catch (e) {}
  };

  const openStory = (story) => {
    navigation.navigate('StoryScreen', { story, savedNode: progress[story.id] });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Библиотека Историй</Text>

      <FlatList
        data={STORIES}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => {
          const hasProgress = progress[item.id] && progress[item.id] !== 'start';
          
          return (
            <TouchableOpacity style={styles.card} activeOpacity={0.8} onPress={() => openStory(item)}>
              <Image source={item.cover} style={styles.cardCover} />
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
                <Text style={styles.cardDescription} numberOfLines={3}>{item.description}</Text>
                
                <View style={styles.actionsRow}>
                  <View style={styles.mainButton}>
                    <Text style={styles.mainButtonText}>
                      {hasProgress ? 'Продолжить' : 'Начать'}
                    </Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

function StoryScreen({ route, navigation }) {
  const { story, savedNode } = route.params;
  
  const [currentNodeId, setCurrentNodeId] = useState(savedNode || story.startNode);
  const currentNode = story.nodes[currentNodeId];
  
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const timerAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (currentNode.type !== 'ending') {
      saveProgress(story.id, currentNodeId);
    } else {
      clearProgress(story.id);
    }

    fadeAnim.setValue(0);
    timerAnim.setValue(1);

    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 800,
      useNativeDriver: true,
    }).start();

    if (currentNode.type === 'choice' && currentNode.time) {
      Animated.timing(timerAnim, {
        toValue: 0,
        duration: currentNode.time * 1000,
        useNativeDriver: false,
      }).start(({ finished }) => {
        if (finished) {
          handleChoice(currentNode.choices[0].next);
        }
      });
    }
  }, [currentNodeId]);

  const saveProgress = async (id, nodeId) => {
    try {
      const data = await AsyncStorage.getItem(PROGRESS_KEY);
      const parsed = data ? JSON.parse(data) : {};
      parsed[id] = nodeId;
      await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(parsed));
    } catch (e) {}
  };

  const clearProgress = async (id) => {
    try {
      const data = await AsyncStorage.getItem(PROGRESS_KEY);
      if (data) {
        const parsed = JSON.parse(data);
        delete parsed[id];
        await AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(parsed));
      }
    } catch (e) {}
  };

  const handleChoice = (nextNodeId) => {
    timerAnim.stopAnimation();
    Animated.timing(fadeAnim, {
      toValue: 0,
      duration: 400,
      useNativeDriver: true,
    }).start(() => {
      setCurrentNodeId(nextNodeId);
    });
  };

  const handleNarrativeContinue = () => {
    handleChoice(currentNode.next);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderRelease: (evt, gestureState) => {
        if (currentNode.type !== 'choice') return;
        
        if (gestureState.dx > SCREEN_WIDTH * 0.25 && currentNode.choices.length > 1) {
          handleChoice(currentNode.choices[1].next);
        } 
        else if (gestureState.dx < -SCREEN_WIDTH * 0.25) {
          handleChoice(currentNode.choices[0].next);
        }
      },
    })
  ).current;

  const renderActionArea = () => {
    switch (currentNode.type) {
      case 'narrative':
        return (
          <TouchableOpacity style={styles.continueButton} onPress={handleNarrativeContinue}>
            <Text style={styles.continueButtonText}>Продолжить</Text>
          </TouchableOpacity>
        );
      case 'choice':
        return (
          <View style={styles.choicesContainer}>
            <Text style={styles.swipeHint}>Свайп для выбора</Text>
            {currentNode.choices.map((choice, index) => (
              <TouchableOpacity
                key={index}
                style={styles.choiceButton}
                onPress={() => handleChoice(choice.next)}
              >
                <Text style={styles.choiceText}>{choice.text}</Text>
              </TouchableOpacity>
            ))}
          </View>
        );
      case 'ending':
        return (
          <View style={styles.choicesContainer}>
            <Text style={styles.endingTitle}>Концовка: {currentNode.title}</Text>
            <TouchableOpacity style={styles.endingButton} onPress={() => navigation.goBack()}>
              <Text style={styles.endingButtonText}>Вернуться к историям</Text>
            </TouchableOpacity>
          </View>
        );
    }
  };

  const sceneSource = currentNode.scene ? currentNode.scene : story.cover;
  
  const timerWidth = timerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%']
  });

  return (
    <View style={styles.storyContainer} {...panResponder.panHandlers}>
      {currentNode.type === 'choice' && currentNode.time && (
        <View style={styles.timerContainer}>
          <Animated.View style={[styles.timerBar, { width: timerWidth }]} />
        </View>
      )}

      <Animated.View style={[styles.storyCard, { opacity: fadeAnim }]}>
        <Image source={sceneSource} style={styles.sceneImage} />
        <View style={styles.sceneGradient} />
        
        <View style={styles.sceneContent}>
          <Text style={styles.sceneText}>{currentNode.text}</Text>
        </View>
      </Animated.View>

      <View style={styles.controlsArea}>
        {renderActionArea()}
      </View>
    </View>
  );
}

export default function App() {
  return (
    <NavigationContainer theme={MyDarkTheme}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#0b1220' },
          headerTintColor: '#f9fafb',
          headerTitleStyle: { fontWeight: '700' },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: '#0b0f1a' }
        }}
      >
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Stories' }} />
        <Stack.Screen 
          name="StoryScreen" 
          component={StoryScreen} 
          options={({ route }) => ({ title: route.params.story.title })} 
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#0b0f1a' },
  storyContainer: { flex: 1, backgroundColor: '#0b0f1a' },
  title: { fontSize: 32, fontWeight: '800', color: '#f9fafb', marginTop: 16 },
  subtitle: { fontSize: 16, color: '#94a3b8', marginBottom: 24 },
  listContent: { paddingBottom: 20 },
  card: { flexDirection: 'row', backgroundColor: '#111827', borderRadius: 20, marginBottom: 16, padding: 12, borderWidth: 1, borderColor: '#1f2937' },
  cardCover: { width: 90, height: 130, borderRadius: 16 },
  cardContent: { flex: 1, marginLeft: 16, justifyContent: 'space-between' },
  cardTitle: { fontSize: 18, fontWeight: '800', color: '#f9fafb' },
  cardDescription: { fontSize: 13, color: '#cbd5e1', lineHeight: 18, marginVertical: 6 },
  actionsRow: { flexDirection: 'row' },
  mainButton: { backgroundColor: '#7c3aed', paddingVertical: 8, paddingHorizontal: 16, borderRadius: 10 },
  mainButtonText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  
  storyCard: { flex: 3, overflow: 'hidden', position: 'relative' },
  timerContainer: { height: 6, backgroundColor: '#1f2937', position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 },
  timerBar: { height: '100%', backgroundColor: '#ef4444' },
  sceneImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  sceneGradient: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(11, 15, 26, 0.7)' },
  sceneContent: { ...StyleSheet.absoluteFillObject, padding: 24, justifyContent: 'center', alignItems: 'center' },
  sceneText: { fontSize: 22, lineHeight: 32, color: '#f9fafb', fontWeight: '600', textAlign: 'center' },
  
  controlsArea: { flex: 1.5, backgroundColor: '#0b0f1a', borderTopWidth: 1, borderColor: '#1f2937', justifyContent: 'center', padding: 20 },
  continueButton: { backgroundColor: '#7c3aed', paddingVertical: 18, borderRadius: 16, alignItems: 'center' },
  continueButtonText: { color: '#ffffff', fontWeight: '800', fontSize: 17 },
  choicesContainer: { alignItems: 'stretch' },
  swipeHint: { textAlign: 'center', color: '#64748b', fontSize: 12, marginBottom: 16, textTransform: 'uppercase' },
  choiceButton: { backgroundColor: '#1e293b', paddingVertical: 16, paddingHorizontal: 20, borderRadius: 12, marginBottom: 10, borderWidth: 1, borderColor: '#334155' },
  choiceText: { color: '#e2e8f0', fontSize: 15, fontWeight: '600' },
  endingTitle: { color: '#f59e0b', fontSize: 18, fontWeight: '800', textAlign: 'center', marginBottom: 20 },
  endingButton: { backgroundColor: '#1f2937', paddingVertical: 16, borderRadius: 12, alignItems: 'center' },
  endingButtonText: { color: '#cbd5e1', fontWeight: '700', fontSize: 15 }
});