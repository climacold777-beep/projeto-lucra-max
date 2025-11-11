'use client';

import { useState, useEffect } from 'react';
import { callEdgeFunction } from '../../lib/supabase';
import Link from 'next/link';

export default function Dashboard() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [subscriptionData, setSubscriptionData] = useState<any>(null);
  const [showEmailForm, setShowEmailForm] = useState(true);
  const [message, setMessage] = useState('');

  // Verificar se já tem dados de assinatura no localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedSubscription = localStorage.getItem('custo_real_pro_subscription');
      if (savedSubscription) {
        try {
          const data = JSON.parse(savedSubscription);
          setSubscriptionData(data);
          setShowEmailForm(false);
        } catch (error) {
          console.error('Erro ao carregar dados da assinatura:', error);
        }
      }
    }
  }, []);

  const handleCheckSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email.trim()) {
      setMessage('Por favor, insira um email válido.');
      return;
    }

    setIsLoading(true);
    setMessage('');

    try {
      const data = await callEdgeFunction('check-subscription-status', {
        email: email.trim()
      });

      if (data.hasActiveSubscription) {
        // Salvar dados da assinatura
        const subscriptionInfo = {
          email: email.trim(),
          status: data.status,
          currentPeriodEnd: data.currentPeriodEnd,
          customerId: data.customerId,
          hasActiveSubscription: true
        };

        localStorage.setItem('custo_real_pro_subscription', JSON.stringify(subscriptionInfo));
        localStorage.setItem('custo_real_pro_unlimited', 'true');
        
        setSubscriptionData(subscriptionInfo);
        setShowEmailForm(false);
        setMessage('');
      } else {
        setMessage('Nenhuma assinatura ativa encontrada para este email.');
      }
    } catch (error: any) {
      console.error('Erro ao verificar assinatura:', error);
      setMessage('Erro ao verificar assinatura. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleManageSubscription = async () => {
    if (!subscriptionData?.customerId) {
      setMessage('Erro: ID do cliente não encontrado.');
      return;
    }

    setIsLoading(true);
    try {
      const data = await callEdgeFunction('create-customer-portal', {
        customerId: subscriptionData.customerId,
        returnUrl: window.location.href
      });
      
      if (data.url) {
        window.open(data.url, '_blank');
      } else {
        setMessage('Erro ao abrir portal do cliente. Tente novamente.');
      }
    } catch (error) {
      console.error('Erro ao abrir portal:', error);
      setMessage('Erro ao abrir portal do cliente. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCheckAnotherEmail = () => {
    setShowEmailForm(true);
    setSubscriptionData(null);
    setEmail('');
    setMessage('');
    localStorage.removeItem('custo_real_pro_subscription');
    localStorage.removeItem('custo_real_pro_unlimited');
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString('pt-BR');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Header */}
      <div className="bg-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Dashboard - LucraMax</h1>
              <p className="text-lg text-gray-600 mt-2">Gerencie sua assinatura</p>
            </div>
            <Link 
              href="/custo-real-pro"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              <i className="ri-calculator-line"></i>
              <span>Ir para Calculadora</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12">
        {showEmailForm ? (
          /* Formulário de Verificação por Email */
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <i className="ri-mail-line text-blue-600 text-3xl"></i>
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">Verificar Assinatura</h2>
              <p className="text-gray-600">
                Digite seu email para verificar o status da sua assinatura
              </p>
            </div>

            <form onSubmit={handleCheckSubscription} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email da Assinatura
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="seu@email.com"
                  required
                />
              </div>

              {message && (
                <div className={`p-4 rounded-lg ${
                  message.includes('Erro') || message.includes('Nenhuma') 
                    ? 'bg-red-50 border border-red-200 text-red-700' 
                    : 'bg-green-50 border border-green-200 text-green-700'
                }`}>
                  {message}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 px-6 rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    <span>Verificando...</span>
                  </>
                ) : (
                  <>
                    <i className="ri-search-line"></i>
                    <span>Verificar Assinatura</span>
                  </>
                )}
              </button>
            </form>
          </div>
        ) : (
          /* Dashboard da Assinatura */
          <div className="space-y-6">
            {/* Card de Status da Assinatura */}
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                    <i className="ri-vip-crown-line text-green-600 text-2xl"></i>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800">Assinatura Ativa</h2>
                    <p className="text-gray-600">Versão Completa do LucraMax</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                    {subscriptionData?.status === 'active' ? 'Ativa' : 'Inativa'}
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="font-semibold text-blue-800 mb-2">Email da Conta</h3>
                  <p className="text-blue-700">{subscriptionData?.email}</p>
                </div>
                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <h3 className="font-semibold text-purple-800 mb-2">Próxima Cobrança</h3>
                  <p className="text-purple-700">
                    {subscriptionData?.currentPeriodEnd 
                      ? formatDate(subscriptionData.currentPeriodEnd)
                      : 'Não disponível'
                    }
                  </p>
                </div>
              </div>

              <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
                <h3 className="font-semibold text-green-800 mb-3">✅ Benefícios Ativos</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <i className="ri-check-line text-green-600"></i>
                    <span className="text-green-700">Cálculos Ilimitados</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <i className="ri-check-line text-green-600"></i>
                    <span className="text-green-700">Todas as Funcionalidades</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <i className="ri-check-line text-green-600"></i>
                    <span className="text-green-700">Suporte Prioritário</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <i className="ri-check-line text-green-600"></i>
                    <span className="text-green-700">Atualizações Automáticas</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={handleManageSubscription}
                  disabled={isLoading}
                  className="flex-1 bg-gradient-to-r from-purple-500 to-pink-600 text-white py-3 px-6 rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  {isLoading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Carregando...</span>
                    </>
                  ) : (
                    <>
                      <i className="ri-settings-3-line"></i>
                      <span>Gerenciar Assinatura</span>
                    </>
                  )}
                </button>
                
                <Link 
                  href="/custo-real-pro"
                  className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-all flex items-center justify-center space-x-2"
                >
                  <i className="ri-calculator-line"></i>
                  <span>Ir para Calculadora</span>
                </Link>
              </div>
            </div>

            {/* Card de Ações Rápidas */}
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <h3 className="text-xl font-bold text-gray-800 mb-6">Ações Rápidas</h3>
              <div className="grid md:grid-cols-3 gap-4">
                <button
                  onClick={handleCheckAnotherEmail}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 px-4 rounded-lg font-medium transition-all flex items-center justify-center space-x-2"
                >
                  <i className="ri-mail-line"></i>
                  <span>Verificar Outro Email</span>
                </button>
                
                <Link 
                  href="/custo-real-pro"
                  className="bg-blue-100 hover:bg-blue-200 text-blue-700 py-3 px-4 rounded-lg font-medium transition-all flex items-center justify-center space-x-2"
                >
                  <i className="ri-calculator-line"></i>
                  <span>Nova Calculadora</span>
                </Link>
                
                <button
                  onClick={handleManageSubscription}
                  disabled={isLoading}
                  className="bg-purple-100 hover:bg-purple-200 text-purple-700 py-3 px-4 rounded-lg font-medium transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
                >
                  <i className="ri-credit-card-line"></i>
                  <span>Faturamento</span>
                </button>
              </div>
            </div>

            {message && (
              <div className={`p-4 rounded-lg ${
                message.includes('Erro') 
                  ? 'bg-red-50 border border-red-200 text-red-700' 
                  : 'bg-green-50 border border-green-200 text-green-700'
              }`}>
                {message}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}