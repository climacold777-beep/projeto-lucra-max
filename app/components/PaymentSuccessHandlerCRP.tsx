
'use client';

import { useEffect, useState } from 'react';
import { callEdgeFunction } from '../../lib/supabase';

interface PaymentSuccessHandlerCRPProps {
  sessionId: string;
  onSuccess: () => void;
}

export default function PaymentSuccessHandlerCRP({ sessionId, onSuccess }: PaymentSuccessHandlerCRPProps) {
  const [isProcessing, setIsProcessing] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [paymentData, setPaymentData] = useState<any>(null);

  useEffect(() => {
    const handlePaymentSuccess = async () => {
      try {
        console.log('Processando pagamento para Custo Real Pro:', sessionId);

        const data = await callEdgeFunction('handle-payment-success', {
          sessionId: sessionId
        });

        console.log('Resposta do pagamento:', data);

        if (data.success && data.unlimitedAccess) {
          // Salvar dados completos do pagamento
          localStorage.setItem('custo_real_pro_unlimited', 'true');
          localStorage.setItem('custo_real_pro_subscription_id', data.subscriptionId || '');
          localStorage.setItem('custo_real_pro_customer_id', data.customerId || '');
          localStorage.setItem('custo_real_pro_customer_email', data.customerEmail || '');
          localStorage.setItem('custo_real_pro_customer_name', data.customerName || '');
          localStorage.setItem('custo_real_pro_portal_url', data.customerPortalUrl || '');
          localStorage.setItem('custo_real_pro_period_end', data.currentPeriodEnd || '');
          
          // Limpar contador de uso
          localStorage.removeItem('custo-real-pro-usage-count');
          
          setPaymentData(data);
          console.log('Acesso ilimitado ativado para Custo Real Pro');
          
          // Aguardar 2 segundos para mostrar sucesso antes de chamar onSuccess
          setTimeout(() => {
            onSuccess();
          }, 3000);
        } else {
          throw new Error(data.error || 'Falha ao ativar acesso ilimitado');
        }
      } catch (error: any) {
        console.error('Erro ao processar pagamento:', error);
        setError(error.message || 'Erro desconhecido');
      } finally {
        setIsProcessing(false);
      }
    };

    if (sessionId) {
      handlePaymentSuccess();
    }
  }, [sessionId, onSuccess]);

  if (isProcessing) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4 text-center">
          <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4"></div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">Processando Pagamento</h3>
          <p className="text-gray-600">
            Aguarde enquanto confirmamos seu pagamento e ativamos o acesso ilimitado...
          </p>
        </div>
      </div>
    );
  }

  if (paymentData && !error) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8 max-w-lg w-full mx-4 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <i className="ri-check-line text-green-600 text-3xl"></i>
          </div>
          
          <h3 className="text-2xl font-bold text-gray-800 mb-3">🎉 Pagamento Confirmado!</h3>
          
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
            <h4 className="font-semibold text-green-800 mb-2">✅ Acesso Ilimitado Ativado</h4>
            <p className="text-green-700 text-sm">
              Agora você pode usar a Custo Real Pro sem limites de cálculos!
            </p>
          </div>

          {paymentData.customerEmail && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <h4 className="font-semibold text-blue-800 mb-2">📧 Confirmação Enviada</h4>
              <p className="text-blue-700 text-sm">
                Recibo enviado para: <strong>{paymentData.customerEmail}</strong>
              </p>
            </div>
          )}

          {paymentData.customerPortalUrl && (
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-6">
              <h4 className="font-semibold text-purple-800 mb-2">🔧 Gerenciar Assinatura</h4>
              <p className="text-purple-700 text-sm mb-3">
                Acesse seu painel para cancelar, alterar pagamento ou baixar faturas:
              </p>
              <a
                href={paymentData.customerPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors"
              >
                <i className="ri-external-link-line"></i>
                <span>Abrir Painel do Cliente</span>
              </a>
            </div>
          )}

          <div className="space-y-3">
            <button
              onClick={onSuccess}
              className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 px-6 rounded-lg font-semibold hover:shadow-lg transition-all"
            >
              Começar a Usar Agora
            </button>
            
            {paymentData.customerPortalUrl && (
              <button
                onClick={() => {
                  window.open(paymentData.customerPortalUrl, '_blank');
                  onSuccess();
                }}
                className="w-full bg-gray-200 text-gray-700 py-2 px-6 rounded-lg font-medium hover:bg-gray-300 transition-all"
              >
                Ir para Painel do Cliente
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4 text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="ri-error-warning-line text-red-500 text-2xl"></i>
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">Erro no Pagamento</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <div className="space-y-3">
            <button
              onClick={() => window.location.reload()}
              className="w-full bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors"
            >
              Tentar Novamente
            </button>
            <button
              onClick={() => window.location.href = '/custo-real-pro'}
              className="w-full bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Voltar à Calculadora
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
