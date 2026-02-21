import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  StyleSheet,
  TextInput,
  Dimensions,
  Alert,
  View
} from 'react-native';
import {
  Button,
  RadioButton,
  Text,
  Provider as PaperProvider,
  Card
} from 'react-native-paper';
import { BarChart } from 'react-native-chart-kit';

export default function Optimasi() {

  const [E1, setE1] = useState('');
  const [E2, setE2] = useState('');
  const [E3, setE3] = useState('');

  const [B1lama, setB1lama] = useState('');
  const [B2lama, setB2lama] = useState('');
  const [B3lama, setB3lama] = useState('');

  const [lowBoundOption, setLowBoundOption] = useState('0');

  const [Zlama, setZlama] = useState<number | null>(null);
  const [Zoptimasi, setZoptimasi] = useState<number | null>(null);
  const [hasilOptimasi, setHasilOptimasi] = useState({ B1: 0, B2: 0, B3: 0 });
  const [status, setStatus] = useState<string | null>(null);
  const [analisis, setAnalisis] = useState('');
  const [loading, setLoading] = useState(false);

  // 🔥 RESET HASIL SETIAP INPUT BERUBAH
  useEffect(() => {
    setZoptimasi(null);
    setZlama(null);
    setStatus(null);
    setAnalisis('');
  }, [E1, E2, E3, B1lama, B2lama, B3lama, lowBoundOption]);

  const hitungOptimasi = async () => {

    if (!E1 || !E2 || !E3 || !B1lama || !B2lama || !B3lama) {
      Alert.alert("Error", "Semua input harus diisi");
      return;
    }

    const totalLama =
      parseFloat(B1lama) +
      parseFloat(B2lama) +
      parseFloat(B3lama);

    if (Math.abs(totalLama - 100) > 0.01) {
      Alert.alert("Error", "Total Strategi Lama harus 100%");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('http://localhost:5000/optimasi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store', // 🔥 supaya web tidak cache
        body: JSON.stringify({
          E1: parseFloat(E1),
          E2: parseFloat(E2),
          E3: parseFloat(E3),
          B1_lama: parseFloat(B1lama),
          B2_lama: parseFloat(B2lama),
          B3_lama: parseFloat(B3lama),
          lowBound: parseInt(lowBoundOption)
        })
      });

      const data = await res.json();

      if (!res.ok) {
        Alert.alert("Error", data.error || "Terjadi kesalahan");
        return;
      }

      setZlama(data.Z_lama);
      setZoptimasi(data.Z);
      setStatus(data.status);

      setHasilOptimasi({
        B1: data.B1,
        B2: data.B2,
        B3: data.B3
      });

      const maxMedia = Math.max(data.B1, data.B2, data.B3);

      if (maxMedia === data.B1) {
        setAnalisis("Media Offline menjadi alokasi optimal terbesar.");
      } else if (maxMedia === data.B2) {
        setAnalisis("Media Online menjadi alokasi optimal terbesar.");
      } else {
        setAnalisis("Media Cetak menjadi alokasi optimal terbesar.");
      }

    } catch (error) {
      Alert.alert("Error", "Backend tidak terhubung");
    } finally {
      setLoading(false);
    }
  };

  return (
    <PaperProvider>
      <ScrollView contentContainerStyle={styles.container}>

        <Text style={styles.title}>Optimasi Budget Marketing</Text>

        <Text style={styles.subtitle}>Input Efektivitas</Text>

        <TextInput
          style={styles.input}
          placeholder="E1 - Offline"
          keyboardType="numeric"
          value={E1}
          onChangeText={setE1}
        />

        <TextInput
          style={styles.input}
          placeholder="E2 - Online"
          keyboardType="numeric"
          value={E2}
          onChangeText={setE2}
        />

        <TextInput
          style={styles.input}
          placeholder="E3 - Cetak"
          keyboardType="numeric"
          value={E3}
          onChangeText={setE3}
        />

        <Text style={styles.subtitle}>Strategi Lama (%)</Text>

        <TextInput
          style={styles.input}
          placeholder="Offline Lama"
          keyboardType="numeric"
          value={B1lama}
          onChangeText={setB1lama}
        />

        <TextInput
          style={styles.input}
          placeholder="Online Lama"
          keyboardType="numeric"
          value={B2lama}
          onChangeText={setB2lama}
        />

        <TextInput
          style={styles.input}
          placeholder="Cetak Lama"
          keyboardType="numeric"
          value={B3lama}
          onChangeText={setB3lama}
        />

        <RadioButton.Group
          onValueChange={setLowBoundOption}
          value={lowBoundOption}
        >
          <RadioButton.Item label="LowBound = 0%" value="0" />
          <RadioButton.Item label="LowBound = 5%" value="5" />
        </RadioButton.Group>

        <Button
          mode="contained"
          onPress={hitungOptimasi}
          loading={loading}
          style={{ marginTop: 10 }}
        >
          Hitung Optimasi
        </Button>

        {Zoptimasi !== null && (
          <Card style={styles.card}>
            <Card.Content>

              <Text>Status Solver: {status}</Text>

              <Text style={styles.result}>
                Z Strategi Lama: {Zlama?.toFixed(2)}
              </Text>

              <Text style={styles.result}>
                Z Strategi Optimal: {Zoptimasi?.toFixed(2)}
              </Text>

              <BarChart
                data={{
                  labels: ['Offline', 'Online', 'Cetak'],
                  datasets: [{
                    data: [
                      hasilOptimasi.B1,
                      hasilOptimasi.B2,
                      hasilOptimasi.B3
                    ]
                  }]
                }}
                width={Dimensions.get('window').width - 80}
                height={220}
                yAxisLabel=""
                yAxisSuffix="%"
                fromZero
                chartConfig={{
                  backgroundColor: '#ffffff',
                  backgroundGradientFrom: '#f9f9f9',
                  backgroundGradientTo: '#ffffff',
                  decimalPlaces: 2,
                  color: (opacity = 1) =>
                    `rgba(0,102,204,${opacity})`,
                  labelColor: () => '#000'
                }}
                style={{ marginTop: 20, borderRadius: 10 }}
              />

              <View style={{ marginTop: 15 }}>
                <Text>Offline: {hasilOptimasi.B1.toFixed(2)}%</Text>
                <Text>Online: {hasilOptimasi.B2.toFixed(2)}%</Text>
                <Text>Cetak: {hasilOptimasi.B3.toFixed(2)}%</Text>
              </View>

              <Text style={styles.analisis}>{analisis}</Text>

            </Card.Content>
          </Card>
        )}

      </ScrollView>
    </PaperProvider>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#fff', flexGrow: 1 },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 20,
    marginTop: 40
  },
  subtitle: {
    fontSize: 16,
    marginTop: 20,
    marginBottom: 5,
    fontWeight: '600'
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 10,
    marginBottom: 10,
    borderRadius: 8
  },
  card: { marginTop: 20, padding: 10 },
  result: {
    marginTop: 10,
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center'
  },
  analisis: {
    marginTop: 15,
    fontSize: 15,
    textAlign: 'center',
    fontStyle: 'italic'
  }
});