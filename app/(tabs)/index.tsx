import React, { useState } from 'react';
import { 
  StyleSheet, 
  Text, 
  View, 
  SafeAreaView, 
  TextInput, // Componente para entrada de texto
  Pressable, // Componente para botão
  ActivityIndicator, // "Spinner" de carregamento
  Keyboard, // Para fechar o teclado
  ScrollView,
  KeyboardAvoidingView,
  Platform
} from 'react-native';

// 1. Interface (TypeScript) para os dados do endereço
// Adicionei "erro?: boolean" para tratar CEPs que não existem
interface EnderecoData {
  cep: string;
  logradouro: string;
  complemento: string;
  bairro: string;
  localidade: string;
  uf: string;
  ddd: string;
  erro?: boolean; // A API retorna isso se o CEP não for encontrado
}

export default function CepFinderApp() {
  
  // 2. Estados
  const [cep, setCep] = useState(''); // Guarda o CEP digitado
  const [endereco, setEndereco] = useState<EnderecoData | null>(null); // Guarda o resultado
  const [loading, setLoading] = useState(false); // Controla o "carregando"
  const [error, setError] = useState<string | null>(null); // Guarda mensagens de erro

  // 3. Função para buscar o CEP
  const handleSearchCep = async () => {
    // Validação simples
    if (cep.length !== 8) {
      setError('Por favor, digite um CEP válido com 8 dígitos.');
      setEndereco(null);
      return;
    }

    Keyboard.dismiss(); // Fecha o teclado
    setLoading(true);
    setError(null);
    setEndereco(null);

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data: EnderecoData = await response.json();

      // VALIDAÇÃO IMPORTANTE: a API viaCEP retorna "erro: true"
      // se o CEP tiver 8 dígitos mas não for encontrado.
      if (data.erro) {
        setError('CEP não encontrado. Verifique o número digitado.');
      } else {
        // Sucesso! Salva os dados
        setEndereco(data);
      }

    } catch (err) {
      // Erro de rede (internet caiu, etc)
      setError('Não foi possível buscar o CEP. Verifique sua conexão.');
      console.error(err);
    } finally {
      // Para o "loading" independentemente do resultado
      setLoading(false);
    }
  };

  // 4. Função para limpar a busca
  const handleClear = () => {
    setCep('');
    setEndereco(null);
    setError(null);
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.container}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <Text style={styles.title}>Buscador de CEP</Text>
          <Text style={styles.label}>Digite o CEP (apenas números):</Text>
          
          <TextInput
            style={styles.input}
            placeholder="00000000"
            value={cep}
            onChangeText={setCep}
            keyboardType="numeric" // Mostra o teclado numérico
            maxLength={8} // Limita a 8 dígitos
          />

          {/* Botão de Buscar */}
          <Pressable 
            style={({ pressed }) => [styles.button, pressed && styles.buttonPressed]} 
            onPress={handleSearchCep}
            disabled={loading} // Desativa o botão enquanto carrega
          >
            {/* Mostra "Buscando..." ou "Buscar" */}
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.buttonText}>Buscar Endereço</Text>
            )}
          </Pressable>

          {/* Botão de Limpar (só aparece se tiver resultado ou erro) */}
          {(endereco || error) && !loading && (
             <Pressable 
              style={({ pressed }) => [styles.button, styles.clearButton, pressed && styles.buttonPressed]} 
              onPress={handleClear}
            >
              <Text style={[styles.buttonText, styles.clearButtonText]}>Limpar</Text>
            </Pressable>
          )}


          {/* --- Área de Resultado --- */}

          {/* Mostra erro, se houver */}
          {error && (
            <View style={styles.resultCard}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          {/* Mostra o endereço, se for encontrado */}
          {endereco && (
            <View style={styles.resultCard}>
              <Text style={styles.infoText}>
                <Text style={styles.infoLabel}>Logradouro: </Text>
                {endereco.logradouro || '(Sem Logradouro)'}
              </Text>
              <Text style={styles.infoText}>
                <Text style={styles.infoLabel}>Bairro: </Text>
                {endereco.bairro}
              </Text>
              <Text style={styles.infoText}>
                <Text style={styles.infoLabel}>Cidade: </Text>
                {endereco.localidade}
              </Text>
              <Text style={styles.infoText}>
                <Text style={styles.infoLabel}>Estado: </Text>
                {endereco.uf}
              </Text>
              <Text style={styles.infoText}>
                <Text style={styles.infoLabel}>DDD: </Text>
                {endereco.ddd}
              </Text>
            </View>
          )}

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// --- Estilos ---
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f4f4f5',
  },
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    padding: 24,
    justifyContent: 'center', // Centraliza se o conteúdo for pequeno
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#18181b',
    textAlign: 'center',
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    color: '#3f3f46',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d4d4d8',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 18,
    marginBottom: 20,
    color: '#18181b',
  },
  button: {
    backgroundColor: '#0369a1', // Azul (sky-700)
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
  },
  clearButton: {
    backgroundColor: '#d4d4d8', // Cinza
  },
  clearButtonText: {
    color: '#3f3f46',
  },
  resultCard: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 20,
    marginTop: 24,
    borderWidth: 1,
    borderColor: '#e4e4e7',
  },
  errorText: {
    color: '#dc2626', // Vermelho (red-600)
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  infoText: {
    fontSize: 18,
    color: '#3f3f46',
    marginBottom: 10,
  },
  infoLabel: {
    fontWeight: 'bold',
    color: '#18181b',
  },
});