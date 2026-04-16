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
        text: 'Системный сбой. Уровень 4 инициировал протокол удаления данных. Ваше цифровое тело мерцать...',
        next: 'choice1'
      },
      choice1: {
        type: 'choice',
        text: 'Перед вами два портала. Один ведет в архив, другой — к шлюзу обслуживания.',
        time: 12,
        scene: require('./assets/images/cyber_archive.png'), 
        choices: [
          { text: 'В архив', next: 'archive_nar' },
          { text: 'К шлюзу', next: 'vent_nar' }
        ]
      },
      archive_nar: {
        type: 'narrative',
        text: 'Архив полон забытых фрагментов кода. Здесь безопасно... пока.',
        next: 'portal_choice'
      },
      vent_nar: {
        type: 'narrative',
        text: 'Шлюз обслуживания узок. Вы скользите сквозь потоки данных.',
        scene: require('./assets/images/cyber_vent.png'),
        next: 'portal_choice'
      },
      portal_choice: {
        type: 'choice',
        text: 'Вы у ядра. Прыгнуть в портал или стабилизировать его?',
        time: 7,
        scene: require('./assets/images/cyber_core.png'),
        choices: [
          { text: 'Прыгнуть!', next: 'ending_win' },
          { text: 'Стабилизировать', next: 'ending_god' }
        ]
      },
      ending_win: { type: 'ending', text: 'Вы вырвались в реальный мир. [Хорошая концовка]', title: 'Свобода' },
      ending_god: { type: 'ending', text: 'Вы слились с ядром и стали ИИ. [Секретная концовка]', title: 'Вознесение' },
    }
  },
  {
    id: 'story_2',
    title: 'Станция "Зарион"',
    description: 'Космический хоррор. Вы один на дрейфующей станции.',
    cover: require('./assets/images/space_cover.png'),
    startNode: 'start',
    nodes: {
      start: {
        type: 'narrative',
        text: 'Свет мигает. Кислорода осталось на час. Нужно найти причину поломки.',
        next: 'hallway'
      },
      hallway: {
        type: 'choice',
        text: 'Куда отправимся в первую очередь?',
        time: 15,
        choices: [
          { text: 'В реакторную', next: 'reactor' },
          { text: 'На мостик', next: 'bridge' }
        ]
      },
      reactor: {
        type: 'choice',
        text: 'Реактор перегрет! Нужно охладить его вручную.',
        time: 5,
        scene: require('./assets/images/space_reactor.png'),
        choices: [
          { text: 'Рискнуть', next: 'ending_hero' },
          { text: 'Уйти', next: 'ending_boom' }
        ]
      },
      bridge: {
        type: 'narrative',
        text: 'На мостике вы видите сигнал от спасателей. Но что-то шуршит за спиной...',
        scene: require('./assets/images/space_bridge.png'),
        next: 'ending_rescue'
      },
      ending_hero: { type: 'ending', text: 'Вы спасли станцию, но получили облучение. [Героическая концовка]', title: 'Герой' },
      ending_boom: { type: 'ending', text: 'Станция взорвалась. [Плохая концовка]', title: 'Пепел' },
      ending_rescue: { type: 'ending', text: 'Вас эвакуировали за мгновение до беды. [Нейтральная концовка]', title: 'Спасенный' }
    }
  },
  {
    id: 'story_3',
    title: 'Проклятый особняк',
    description: 'Мистический квест в заброшенном доме.',
    cover: require('./assets/images/mansion_cover.png'),
    startNode: 'start',
    nodes: {
      start: {
        type: 'narrative',
        text: 'Дверь захлопнулась. В холле пахнет сыростью и старыми книгами.',
        scene: require('./assets/images/mansion_hall.png'),
        next: 'search'
      },
      search: {
        type: 'choice',
        text: 'Вы слышите шепот из подвала и видите свет наверху.',
        time: 15,
        choices: [
          { text: 'В подвал', next: 'basement' },
          { text: 'Наверх', next: 'ending_ghost' }
        ]
      },
      basement: {
        type: 'choice',
        text: 'Тут стоит зеркало. Силуэт внутри манит вас.',
        scene: require('./assets/images/mansion_mirror.png'),
        time: 8,
        choices: [
          { text: 'Разбить зеркало', next: 'ending_break' },
          { text: 'Коснуться', next: 'ending_trapped' }
        ]
      },
      ending_break: { type: 'ending', text: 'Проклятие разрушено. Вы свободны. [Хорошая концовка]', title: 'Победа' },
      ending_trapped: { type: 'ending', text: 'Ваша душа теперь по ту сторону зеркала. [Плохая концовка]', title: 'Отражение' },
      ending_ghost: { type: 'ending', text: 'Вы встретили призрака и стали одним из них. [Нейтральная концовка]', title: 'Тень' }
    }
  },
  {
    id: 'story_4',
    title: 'Затерянный остров',
    description: 'Выживание среди джунглей и древних тайн.',
    cover: require('./assets/images/island_cover.png'),
    startNode: 'start',
    nodes: {
      start: {
        type: 'choice',
        text: 'Вы на берегу. Идти вглубь леса или построить плот?',
        time: 20,
        choices: [
          { text: 'В джунгли', next: 'jungle' },
          { text: 'Строить плот', next: 'ending_sea' }
        ]
      },
      jungle: {
        type: 'narrative',
        text: 'Вы нашли древний храм, заросший лианами.',
        scene: require('./assets/images/island_jungle.png'),
        next: 'temple'
      },
      temple: {
        type: 'choice',
        text: 'Внутри храма золотой идол. Взять его?',
        scene: require('./assets/images/island_temple.png'),
        time: 10,
        choices: [
          { text: 'Взять золото', next: 'ending_trap' },
          { text: 'Оставить', next: 'ending_village' }
        ]
      },
      ending_sea: { type: 'ending', text: 'Плот развалился в океане. [Плохая концовка]', title: 'Потоп' },
      ending_trap: { type: 'ending', text: 'Сработала ловушка предков. [Плохая концовка]', title: 'Жадность' },
      ending_village: { type: 'ending', text: 'Вы нашли племя, которое помогло вам. [Хорошая концовка]', title: 'Дом' }
    }
  },
  {
    id: 'story_5',
    title: 'Ночной детектив',
    description: 'Раскройте дело о пропавшем бриллианте.',
    cover: require('./assets/images/noir_cover.png'),
    startNode: 'start',
    nodes: {
      start: {
        type: 'narrative',
        text: 'В ваш офис зашла дама в вуали. Дело пахнет порохом.',
        scene: require('./assets/images/noir_office.png'),
        next: 'investigate'
      },
      investigate: {
        type: 'choice',
        text: 'С чего начнем расследование?',
        time: 15,
        choices: [
          { text: 'Допросить бармена', next: 'ending_truth' },
          { text: 'Слежка на улице', next: 'street' }
        ]
      },
      street: {
        type: 'choice',
        text: 'Вас заметили! Погоня в темном переулке.',
        scene: require('./assets/images/noir_street.png'),
        time: 6,
        choices: [
          { text: 'Стрелять', next: 'ending_jail' },
          { text: 'Скрыться', next: 'ending_lost' }
        ]
      },
      ending_truth: { type: 'ending', text: 'Бармен всё рассказал. Преступник пойман. [Хорошая концовка]', title: 'Правосудие' },
      ending_jail: { type: 'ending', text: 'Превышение самообороны. Лишение лицензии. [Плохая концовка]', title: 'За решеткой' },
      ending_lost: { type: 'ending', text: 'Преступник ушел, дело закрыто. [Нейтральная концовка]', title: 'Тупик' }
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
      <Text style={styles.title}>Библиотека</Text>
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
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardDescription} numberOfLines={2}>{item.description}</Text>
                <View style={styles.mainButton}>
                  <Text style={styles.mainButtonText}>{hasProgress ? 'Продолжить' : 'Начать'}</Text>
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

    Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }).start();

    if (currentNode.type === 'choice' && currentNode.time) {
      Animated.timing(timerAnim, {
        toValue: 0,
        duration: currentNode.time * 1000,
        useNativeDriver: false,
      }).start(({ finished }) => {
        if (finished) handleChoice(currentNode.choices[0].next);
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
    Animated.timing(fadeAnim, { toValue: 0, duration: 300, useNativeDriver: true }).start(() => {
      setCurrentNodeId(nextNodeId);
    });
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderRelease: (evt, gestureState) => {
        if (currentNode.type !== 'choice') return;
        if (gestureState.dx > SCREEN_WIDTH * 0.2) handleChoice(currentNode.choices[1]?.next || currentNode.choices[0].next);
        else if (gestureState.dx < -SCREEN_WIDTH * 0.2) handleChoice(currentNode.choices[0].next);
      },
    })
  ).current;

  const sceneSource = currentNode.scene || story.cover;
  const timerWidth = timerAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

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
        {currentNode.type === 'narrative' && (
          <TouchableOpacity style={styles.continueButton} onPress={() => handleChoice(currentNode.next)}>
            <Text style={styles.continueButtonText}>Далее</Text>
          </TouchableOpacity>
        )}
        {currentNode.type === 'choice' && (
          <View style={styles.choicesContainer}>
            <Text style={styles.swipeHint}>Свайп влево/вправо для выбора</Text>
            {currentNode.choices.map((c, i) => (
              <TouchableOpacity key={i} style={styles.choiceButton} onPress={() => handleChoice(c.next)}>
                <Text style={styles.choiceText}>{c.text}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
        {currentNode.type === 'ending' && (
          <View style={styles.choicesContainer}>
            <Text style={styles.endingTitle}>{currentNode.title}</Text>
            <TouchableOpacity style={styles.endingButton} onPress={() => navigation.goBack()}>
              <Text style={styles.endingButtonText}>В меню</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

export default function App() {
  return (
    <NavigationContainer theme={MyDarkTheme}>
      <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: '#0b1220' }, headerTintColor: '#fff' }}>
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Истории' }} />
        <Stack.Screen name="StoryScreen" component={StoryScreen} options={({ route }) => ({ title: route.params.story.title })} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  storyContainer: { flex: 1 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#fff', marginBottom: 16 },
  listContent: { paddingBottom: 20 },
  card: { flexDirection: 'row', backgroundColor: '#111827', borderRadius: 16, marginBottom: 12, padding: 10 },
  cardCover: { width: 80, height: 110, borderRadius: 12 },
  cardContent: { flex: 1, marginLeft: 12, justifyContent: 'center' },
  cardTitle: { fontSize: 18, fontWeight: 'bold', color: '#fff' },
  cardDescription: { fontSize: 12, color: '#94a3b8', marginVertical: 4 },
  mainButton: { backgroundColor: '#7c3aed', alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  mainButtonText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  storyCard: { flex: 3 },
  sceneImage: { width: '100%', height: '100%' },
  sceneGradient: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
  sceneContent: { ...StyleSheet.absoluteFillObject, padding: 20, justifyContent: 'center' },
  sceneText: { color: '#fff', fontSize: 20, textAlign: 'center', lineHeight: 28 },
  timerContainer: { height: 4, backgroundColor: '#334155' },
  timerBar: { height: '100%', backgroundColor: '#ef4444' },
  controlsArea: { flex: 1, padding: 20, justifyContent: 'center', backgroundColor: '#0b0f1a' },
  continueButton: { backgroundColor: '#7c3aed', padding: 16, borderRadius: 12, alignItems: 'center' },
  continueButtonText: { color: '#fff', fontWeight: 'bold' },
  choiceButton: { backgroundColor: '#1e293b', padding: 14, borderRadius: 10, marginBottom: 8, borderWidth: 1, borderColor: '#334155' },
  choiceText: { color: '#fff', textAlign: 'center' },
  swipeHint: { color: '#64748b', fontSize: 10, textAlign: 'center', marginBottom: 10, textTransform: 'uppercase' },
  endingTitle: { color: '#f59e0b', fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginBottom: 15 },
  endingButton: { backgroundColor: '#334155', padding: 14, borderRadius: 10, alignItems: 'center' },
  endingButtonText: { color: '#fff' }
});