import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, ScrollView, TouchableOpacity, Alert, ActivityIndicator, Modal, TextInput, Image } from 'react-native';
import { TrendingUp, Wallet, Bell, Plus, ArrowUpRight, ArrowDownRight, LogOut, X, ShoppingBag, Coffee, Home, Car, Heart, Zap } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { apiCall } from '../utils/api';

const CATEGORIES = [
  { id: 'home', icon: Home, color: '#6366f1' },
  { id: 'food', icon: Coffee, color: '#f59e0b' },
  { id: 'grocery', icon: ShoppingBag, color: '#10b981' },
  { id: 'transportation', icon: Car, color: '#3b82f6' },
  { id: 'beauty', icon: Heart, color: '#ec4899' },
  { id: 'utilities', icon: Zap, color: '#facc15' },
  { id: 'other', icon: Plus, color: '#94a3b8' }
];

const SummaryCard = ({ title, amount, type }) => {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={[styles.amount, type === 'income' ? styles.income : type === 'expense' ? styles.expense : styles.savings]}>{amount}</Text>
    </View>
  );
};

export default function DashboardScreen({ user, onLogout }) {
  const [stats, setStats] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [insight, setInsight] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  
  const [newTrans, setNewTrans] = useState({
    description: '',
    amount: '',
    category: 'other',
    type: 'expense'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsData, transData, insightData] = await Promise.all([
        apiCall('/transactions/stats', 'GET', null, user.token),
        apiCall('/transactions', 'GET', null, user.token),
        apiCall('/ai/insights', 'GET', null, user.token)
      ]);
      setStats(statsData);
      setTransactions(transData.slice(0, 5));
      setInsight(insightData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTransaction = async () => {
    if (!newTrans.description || !newTrans.amount) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    try {
      await apiCall('/transactions', 'POST', {
        ...newTrans,
        amount: Number(newTrans.amount)
      }, user.token);
      setModalVisible(false);
      setNewTrans({ description: '', amount: '', category: 'other', type: 'expense' });
      fetchData();
    } catch (err) {
      Alert.alert('Error', err.message);
    }
  };

  if (loading && !stats) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text style={styles.loadingText}>Analyzing Finance...</Text>
      </View>
    );
  }

  const spendingDiff = stats ? stats.currentTotal - stats.prevTotalUpToToday : 0;
  const isSpendingMore = spendingDiff > 0;

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0c0e12', '#1a1d23']} style={styles.background} />
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerProfile}>
            <Image 
              source={{ uri: `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.name}` }} 
              style={styles.avatar} 
            />
            <View>
              <Text style={styles.welcome}>Welcome back,</Text>
              <Text style={styles.userName}>{user.name}</Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TouchableOpacity style={styles.iconBtn} onPress={onLogout}>
              <LogOut size={20} color="#94a3b8" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          <SummaryCard title="Salary" amount={`₹${user.salary}`} type="income" />
          <SummaryCard title="Goal" amount={`₹${user.savingsGoal}`} type="savings" />
        </View>

        {/* Actual Spends Card */}
        <View style={[styles.insightCard, isSpendingMore ? styles.borderRed : styles.borderGreen]}>
          <View style={styles.insightHeader}>
            <Text style={styles.insightTitle}>Actual Spends</Text>
            <View style={styles.liveBadge}>
              <Text style={styles.liveText}>{stats?.percentOfIncome.toFixed(1)}% OF INCOME</Text>
            </View>
          </View>
          <Text style={styles.bigAmount}>₹{stats?.currentTotal}</Text>
          
          <View style={[styles.comparisonBox, isSpendingMore ? styles.bgRed : styles.bgGreen]}>
            {isSpendingMore ? <ArrowUpRight size={16} color="#ef4444" /> : <ArrowDownRight size={16} color="#10b981" />}
            <Text style={[styles.comparisonText, isSpendingMore ? styles.textRed : styles.textGreen]}>
              You are spending {isSpendingMore ? 'more' : 'less'} than this time last month
            </Text>
          </View>
        </View>

        {/* AI Insight Section */}
        {insight && (
          <View style={styles.aiBox}>
            <View style={styles.aiHeader}>
              <Text style={styles.aiTitle}>AI Coach Insight</Text>
              <Zap size={16} color="#6366f1" />
            </View>
            <Text style={styles.aiSummary}>{insight.summary}</Text>
          </View>
        )}

        {/* Recent Transactions */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent activity</Text>
          <TouchableOpacity onPress={fetchData}>
            <Text style={styles.viewAll}>Refresh</Text>
          </TouchableOpacity>
        </View>

        {transactions.map((item, index) => {
          const catInfo = CATEGORIES.find(c => c.id === item.category) || CATEGORIES[CATEGORIES.length - 1];
          const IconComp = catInfo.icon;
          return (
            <View key={index} style={styles.transaction}>
              <View style={[styles.transactionIconBox, { backgroundColor: `${catInfo.color}15` }]}>
                  <IconComp size={20} color={catInfo.color} />
              </View>
              <View style={styles.transactionDetails}>
                <Text style={styles.transactionDesc}>{item.description}</Text>
                <Text style={styles.transactionCat}>{item.category} • {new Date(item.date).toLocaleDateString()}</Text>
              </View>
              <Text style={[styles.transactionAmount, { color: item.type === 'income' ? '#10b981' : '#fff' }]}>
                {item.type === 'expense' ? '-' : '+'}₹{item.amount}
              </Text>
            </View>
          );
        })}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Add Transaction Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Transaction</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}><X color="#fff" /></TouchableOpacity>
            </View>
            
            <View style={styles.form}>
              <TextInput 
                style={styles.input} 
                placeholder="Description" 
                placeholderTextColor="#64748b"
                value={newTrans.description}
                onChangeText={(val) => setNewTrans({...newTrans, description: val})}
              />
              <TextInput 
                style={styles.input} 
                placeholder="Amount (₹)" 
                placeholderTextColor="#64748b"
                keyboardType="numeric"
                value={newTrans.amount}
                onChangeText={(val) => setNewTrans({...newTrans, amount: val})}
              />
              
              <Text style={styles.label}>Category</Text>
              <View style={styles.catGrid}>
                {CATEGORIES.map(cat => (
                  <TouchableOpacity 
                    key={cat.id} 
                    style={[styles.catItem, newTrans.category === cat.id && styles.catSelected]}
                    onPress={() => setNewTrans({...newTrans, category: cat.id})}
                  >
                    <cat.icon size={16} color={newTrans.category === cat.id ? '#fff' : '#64748b'} style={{ marginRight: 5 }} />
                    <Text style={[styles.catText, newTrans.category === cat.id && styles.catTextSelected]}>
                      {cat.id.charAt(0).toUpperCase() + cat.id.slice(1)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TouchableOpacity style={styles.submitBtn} onPress={handleAddTransaction}>
                <Text style={styles.submitText}>Add Transaction</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Floating Action Button */}
      <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
        <Plus size={30} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0c0e12' },
  background: { position: 'absolute', left: 0, right: 0, top: 0, height: '100%' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0c0e12' },
  loadingText: { color: '#6366f1', marginTop: 15, fontWeight: '700' },
  scrollView: { padding: 25, paddingTop: 70 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40 },
  headerProfile: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  avatar: { width: 55, height: 55, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  welcome: { color: '#94a3b8', fontSize: 14, fontWeight: '500' },
  userName: { color: '#fff', fontSize: 22, fontWeight: '800' },
  iconBtn: { padding: 12, backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 15, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  statsGrid: { flexDirection: 'row', gap: 16, marginBottom: 24 },
  card: { flex: 1, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 24, padding: 22, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  cardTitle: { color: '#94a3b8', fontSize: 12, fontWeight: '600', marginBottom: 8 },
  amount: { fontSize: 18, fontWeight: '700' },
  income: { color: '#10b981' },
  expense: { color: '#ef4444' },
  savings: { color: '#6366f1' },
  insightCard: { backgroundColor: 'rgba(255,255,255,0.02)', borderRadius: 24, padding: 24, borderWidth: 1, marginBottom: 25 },
  borderRed: { borderColor: 'rgba(239,68,68,0.2)' },
  borderGreen: { borderColor: 'rgba(16,185,129,0.2)' },
  insightHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  insightTitle: { color: '#94a3b8', fontSize: 14, fontWeight: '600', textTransform: 'uppercase' },
  liveBadge: { backgroundColor: 'rgba(99,102,241,0.15)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  liveText: { color: '#6366f1', fontSize: 10, fontWeight: '800' },
  bigAmount: { color: '#fff', fontSize: 36, fontWeight: '800', marginBottom: 20 },
  comparisonBox: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: 12 },
  bgRed: { backgroundColor: 'rgba(239,68,68,0.1)' },
  bgGreen: { backgroundColor: 'rgba(16,185,129,0.1)' },
  comparisonText: { fontSize: 13, fontWeight: '600', flex: 1 },
  textRed: { color: '#ef4444' },
  textGreen: { color: '#10b981' },
  aiBox: { backgroundColor: 'rgba(99,102,241,0.05)', borderRadius: 20, padding: 20, borderLeftWidth: 4, borderLeftColor: '#6366f1', marginBottom: 25 },
  aiHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  aiTitle: { color: '#fff', fontSize: 16, fontWeight: '700' },
  aiSummary: { color: '#94a3b8', fontSize: 14, lineHeight: 20, fontStyle: 'italic' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
  sectionTitle: { color: '#fff', fontSize: 18, fontWeight: '600' },
  viewAll: { color: '#6366f1', fontSize: 14 },
  transaction: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.02)', padding: 15, borderRadius: 16, marginBottom: 10 },
  transactionIconBox: { width: 40, height: 40, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  transactionDetails: { flex: 1 },
  transactionDesc: { color: '#fff', fontSize: 15, fontWeight: '600' },
  transactionCat: { color: '#64748b', fontSize: 12 },
  transactionAmount: { fontSize: 16, fontWeight: '700' },
  fab: { position: 'absolute', bottom: 30, right: 20, backgroundColor: '#6366f1', width: 60, height: 60, borderRadius: 30, justifyContent: 'center', alignItems: 'center', elevation: 5 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#1a1d23', borderTopLeftRadius: 30, borderTopRightRadius: 30, padding: 30, minHeight: '60%' },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 },
  modalTitle: { color: '#fff', fontSize: 20, fontWeight: '700' },
  form: { gap: 15 },
  input: { backgroundColor: 'rgba(255,255,255,0.05)', padding: 15, borderRadius: 12, color: '#fff' },
  label: { color: '#94a3b8', fontSize: 14, fontWeight: '600' },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  catItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  catSelected: { backgroundColor: '#6366f1', borderColor: '#6366f1' },
  catText: { color: '#94a3b8', fontSize: 12, fontWeight: '600' },
  catTextSelected: { color: '#fff' },
  submitBtn: { backgroundColor: '#6366f1', padding: 18, borderRadius: 15, alignItems: 'center', marginTop: 20 },
  submitText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
