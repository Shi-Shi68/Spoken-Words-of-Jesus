import React, { useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView, View, Text, TextInput, Pressable, ScrollView, StyleSheet, StatusBar, Linking } from 'react-native';
import { WebView } from 'react-native-webview';
import { sayings, gospels } from './src/data/sayings';

const CREAM = '#F7F3EC';
const INK = '#292720';
const GOLD = '#B58A45';
const ALLOWED_HOSTS = ['biblegateway.com', 'www.biblegateway.com', 'bible.com', 'www.bible.com'];

function approvedUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && ALLOWED_HOSTS.includes(parsed.hostname);
  } catch {
    return false;
  }
}

function PassageCard({ item, saved, onSave }) {
  return (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <Text style={styles.reference}>{item.reference} · KJV</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={saved ? 'Remove saved passage' : 'Save passage'} onPress={() => onSave(item.id)}>
          <Text style={styles.heart}>{saved ? '♥' : '♡'}</Text>
        </Pressable>
      </View>
      <Text style={styles.passage}>“{item.text}”</Text>
      <View style={styles.cardFoot}>
        <Text style={styles.meta}>{item.book}</Text>
        <Text style={styles.meta}>{item.topic}</Text>
      </View>
    </View>
  );
}

export default function App() {
  const [screen, setScreen] = useState('Home');
  const [query, setQuery] = useState('');
  const [book, setBook] = useState('All');
  const [savedIds, setSavedIds] = useState([]);
  const [savedLoaded, setSavedLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('spoken-words-saved-v1')
      .then(value => { if (value) setSavedIds(JSON.parse(value)); })
      .catch(() => {})
      .finally(() => setSavedLoaded(true));
  }, []);

  useEffect(() => {
    if (savedLoaded) {
      AsyncStorage.setItem('spoken-words-saved-v1', JSON.stringify(savedIds)).catch(() => {});
    }
  }, [savedIds, savedLoaded]);
  const [webUrl, setWebUrl] = useState('https://www.biblegateway.com/passage/?search=John%2014&version=KJV');

  const toggleSaved = id => setSavedIds(old => old.includes(id) ? old.filter(x => x !== id) : [...old, id]);
  const filtered = useMemo(() => sayings.filter(item => {
    const matchesBook = book === 'All' || item.book === book;
    const text = [item.text, item.reference, item.topic, item.book].join(' ').toLowerCase();
    return matchesBook && text.includes(query.trim().toLowerCase());
  }), [book, query]);
  const saved = sayings.filter(item => savedIds.includes(item.id));

  const openOutside = url => Linking.openURL(url).catch(() => {});
  const nav = ['Home', 'Gospels', 'Search', 'Saved', 'Web'];

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={CREAM} />
      <View style={styles.header}>
        <Text style={styles.kicker}>THE KING JAMES VERSION</Text>
        <Text style={styles.brand}>Spoken Words{ '\n' }of Jesus</Text>
        <Text style={styles.subtitle}>His teachings. His promises. His words.</Text>
      </View>

      {screen === 'Web' ? (
        <View style={styles.webWrap}>
          <View style={styles.webIntro}>
            <Text style={styles.heading}>Bible Study</Text>
            <Text style={styles.help}>BibleGateway opens inside the app. Other websites are sent to your browser.</Text>
            <Pressable onPress={() => setWebUrl('https://www.biblegateway.com/passage/?search=John%2014&version=KJV')}>
              <Text style={styles.webLink}>Read John 14 · KJV ↗</Text>
            </Pressable>
          </View>
          <WebView
            source={{ uri: webUrl }}
            originWhitelist={['https://*']}
            javaScriptEnabled
            domStorageEnabled
            onShouldStartLoadWithRequest={request => {
              if (approvedUrl(request.url)) return true;
              if (/^https?:\/\//i.test(request.url)) openOutside(request.url);
              return false;
            }}
            style={styles.web}
          />
        </View>
      ) : (
        <ScrollView style={styles.body} contentContainerStyle={styles.bodyInner} keyboardShouldPersistTaps="handled">
          {screen === 'Home' && (
            <View style={styles.hero}>
              <Text style={styles.heroKicker}>A DAILY PLACE IN HIS WORD</Text>
              <Text style={styles.heroQuote}>“The words that I speak unto you, they are spirit, and they are life.”</Text>
              <Text style={styles.heroRef}>JOHN 6:63 · KJV</Text>
              <Pressable style={styles.goldButton} onPress={() => setScreen('Gospels')}>
                <Text style={styles.goldButtonText}>EXPLORE HIS WORDS  →</Text>
              </Pressable>
            </View>
          )}
          {screen === 'Saved' ? (
            <>
              <Text style={styles.heading}>Saved Words</Text>
              <Text style={styles.help}>Keep meaningful sayings close to your heart.</Text>
              {saved.map(item => <PassageCard key={item.id} item={item} saved onSave={toggleSaved} />)}
              {saved.length === 0 && <Text style={styles.empty}>Your saved passages will appear here. Tap the heart on any saying to save it.</Text>}
            </>
          ) : (
            <>
              {screen !== 'Home' && <Text style={styles.heading}>{screen === 'Search' ? 'Find His Words' : 'Browse the Gospels'}</Text>}
              {screen !== 'Home' && (
                <TextInput
                  style={styles.search}
                  value={query}
                  onChangeText={setQuery}
                  placeholder="Search a word, topic, or Scripture..."
                  placeholderTextColor="#8C877D"
                />
              )}
              {screen !== 'Home' && (
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
                  {gospels.map(name => (
                    <Pressable key={name} onPress={() => setBook(name)} style={[styles.chip, book === name && styles.chipActive]}>
                      <Text style={[styles.chipText, book === name && styles.chipTextActive]}>{name}</Text>
                    </Pressable>
                  ))}
                </ScrollView>
              )}
              <View style={styles.listHead}>
                <Text style={styles.heading}>{screen === 'Home' ? 'Words to Carry With You' : 'Selected Sayings'}</Text>
                <Text style={styles.count}>{filtered.length} passages</Text>
              </View>
              {filtered.slice(0, screen === 'Home' ? 5 : undefined).map(item =>
                <PassageCard key={item.id} item={item} saved={savedIds.includes(item.id)} onSave={toggleSaved} />
              )}
              {filtered.length === 0 && <Text style={styles.empty}>No sayings found. Try another search.</Text>}
            </>
          )}
        </ScrollView>
      )}

      <View style={styles.tabs}>
        {nav.map((name, i) => (
          <Pressable key={name} style={styles.tab} onPress={() => setScreen(name)}>
            <Text style={[styles.tabGlyph, screen === name && styles.active]}>{['⌂', '✧', '⌕', '♡', '◎'][i]}</Text>
            <Text style={[styles.tabLabel, screen === name && styles.active]}>{name}</Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: CREAM },
  header: { paddingHorizontal: 22, paddingTop: 12, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: '#E7E0D5' },
  kicker: { color: GOLD, fontSize: 9, fontWeight: '800', letterSpacing: 2.2, marginBottom: 7 },
  brand: { color: INK, fontSize: 29, lineHeight: 31, fontWeight: '700', letterSpacing: -0.8 },
  subtitle: { color: '#777166', fontSize: 11, marginTop: 6, letterSpacing: 0.3 },
  body: { flex: 1 },
  bodyInner: { padding: 18, paddingBottom: 28 },
  hero: { backgroundColor: INK, borderRadius: 16, padding: 20, marginBottom: 22 },
  heroKicker: { color: '#D8B77D', fontSize: 9, letterSpacing: 1.7, fontWeight: '800', marginBottom: 12 },
  heroQuote: { color: '#FFF9EE', fontSize: 19, lineHeight: 27, fontWeight: '600' },
  heroRef: { color: '#D8B77D', fontSize: 9, letterSpacing: 1.5, marginTop: 13, fontWeight: '700' },
  goldButton: { alignSelf: 'flex-start', marginTop: 18, backgroundColor: GOLD, paddingVertical: 11, paddingHorizontal: 14, borderRadius: 7 },
  goldButtonText: { color: '#211E18', fontSize: 9, fontWeight: '900', letterSpacing: 1 },
  heading: { color: INK, fontSize: 18, fontWeight: '700', marginBottom: 10 },
  listHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 6, marginBottom: 3 },
  count: { color: '#827B70', fontSize: 10 },
  search: { backgroundColor: '#FFFDF9', borderWidth: 1, borderColor: '#E5DED2', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, color: INK, fontSize: 13, marginBottom: 12 },
  filters: { paddingBottom: 13, gap: 7 },
  chip: { paddingHorizontal: 13, paddingVertical: 8, borderRadius: 18, borderWidth: 1, borderColor: '#DED6C9', backgroundColor: '#FBF8F2' },
  chipActive: { backgroundColor: '#302D26', borderColor: '#302D26' },
  chipText: { color: '#5E594F', fontSize: 10, fontWeight: '600' },
  chipTextActive: { color: '#FFF9EE' },
  card: { backgroundColor: '#FFFDF9', borderRadius: 12, padding: 15, marginBottom: 11, borderWidth: 1, borderColor: '#EEE8DE' },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  reference: { color: GOLD, fontSize: 10, fontWeight: '800', letterSpacing: 0.7 },
  heart: { color: '#9A684D', fontSize: 23 },
  passage: { color: INK, fontSize: 15, lineHeight: 23, marginTop: 7, fontWeight: '500' },
  cardFoot: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12, paddingTop: 9, borderTopWidth: 1, borderTopColor: '#F0EBE3' },
  meta: { color: '#777166', fontSize: 9, fontWeight: '700', letterSpacing: 0.6 },
  help: { color: '#777166', fontSize: 12, lineHeight: 18, marginBottom: 14 },
  empty: { color: '#777166', fontSize: 13, lineHeight: 21, paddingVertical: 18 },
  webWrap: { flex: 1 },
  webIntro: { padding: 16, paddingBottom: 8 },
  webLink: { color: '#9A6E2F', fontWeight: '700', fontSize: 12, marginBottom: 5 },
  web: { flex: 1, marginHorizontal: 9, marginBottom: 7, borderRadius: 10, overflow: 'hidden' },
  tabs: { flexDirection: 'row', backgroundColor: '#FFFCF6', borderTopWidth: 1, borderTopColor: '#E7E0D5', paddingTop: 8, paddingBottom: 5 },
  tab: { flex: 1, alignItems: 'center', gap: 3 },
  tabGlyph: { color: '#918A7F', fontSize: 19 },
  tabLabel: { color: '#918A7F', fontSize: 9, fontWeight: '600' },
  active: { color: '#A77C3D' }
});
