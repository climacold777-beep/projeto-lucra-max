
'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { callEdgeFunction } from '../../lib/supabase';
import PaymentSuccessHandlerCRP from '../components/PaymentSuccessHandlerCRP';

interface CustosFixos {
  agua: string;
  energia: string;
  aluguel: string;
  internet: string;
  outros: string;
  diasTrabalhados: string;
  horasPorDia: string;
}

interface CustosVariaveis {
  combustivel: string;
  manutencao: string;
  transporte: string;
  outros: string;
  quantidadeProduzida: string;
  unidadeMedida: 'unidade' | 'Kg' | 'g' | 'm' | 'cm' | 'm²' | 'cm²' | 'm³' | 'cm³' | 'L' | 'ml';
}

interface SalarioDesejado {
  salarioPretendido: string;
  diasTrabalhados: string;
  horasPorDia: string;
}

interface Material {
  id: string;
  nome: string;
  unidade:
    | 'Kg'
    | 'g'
    | 'm'
    | 'cm'
    | 'm²'
    | 'cm²'
    | 'm³'
    | 'cm³'
    | 'L'
    | 'ml'
    | 'unidade';
  quantidadeInsumo: string;
  precoInsumo: string;
  quantidadeUtilizada: string;
  precoPorUnidadeMaior: number;
  precoPorUnidadeMenor: number;
  custoProporcional: number;
}

interface ResultadosCustos {
  total: number;
  custoPorMinuto: number;
  custoPorHora: number;
}

interface ResultadosCustosVariaveis {
  totalCustosVariaveis: number;
  totalMateriais: number;
  totalGeral: number;
  custoPorUnidade: number;
}

interface ResultadoFinal {
  custoTotalProducao: number;
  custoMateriais: number;
  custoMaoDeObra: number;
  custosFixos: number;
  custosVariaveis: number;
  valorLucro: number;
  percentualLucro: number;
  valorImpostos: number;
  precoVendaFinal: number;
}

function CustoRealProContent() {
  // ---------- Estado original ----------
  const [custosFixos, setCustosFixos] = useState<CustosFixos>({
    agua: '',
    energia: '',
    aluguel: '',
    internet: '',
    outros: '',
    diasTrabalhados: '',
    horasPorDia: '',
  });

  const [custosVariaveis, setCustosVariaveis] = useState<CustosVariaveis>({
    combustivel: '',
    manutencao: '',
    transporte: '',
    outros: '',
    quantidadeProduzida: '',
    unidadeMedida: 'unidade',
  });

  const [salarioDesejado, setSalarioDesejado] = useState<SalarioDesejado>({
    salarioPretendido: '',
    diasTrabalhados: '',
    horasPorDia: '',
  });

  const [materiais, setMateriais] = useState<Material[]>([]);
  const [tempoProducao, setTempoProducao] = useState('');
  const [lucroDesejado, setLucroDesejado] = useState('');
  const [tipoLucro, setTipoLucro] = useState<'percentual' | 'valor'>('percentual');
  const [metodoCalculo, setMetodoCalculo] = useState<'margem' | 'markup'>('margem');
  const [taxasMarketplaces, setTaxasMarketplaces] = useState('');
  const [tipoTaxasMarketplaces, setTipoTaxasMarketplaces] = useState<'percentual' | 'valor'>('percentual');
  const [impostos, setImpostos] = useState('');
  const [tipoImposto, setTipoImposto] = useState<'simples' | 'real' | 'presumido' | 'personalizado'>('simples');

  const [resultadosCustosFixos, setResultadosCustosFixos] = useState<ResultadosCustos | null>(null);
  const [resultadosCustosVariaveis, setResultadosCustosVariaveis] = useState<ResultadosCustosVariaveis | null>(null);
  const [resultadosSalario, setResultadosSalario] = useState<{ valorPorHora: number; valorPorMinuto: number } | null>(null);
  const [custoTotalMateriais, setCustoTotalMateriais] = useState(0);
  const [resultadoFinal, setResultadoFinal] = useState<ResultadoFinal | null>(null);

  // ---------- SearchParams ----------
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const success = searchParams.get('success');
  const canceled = searchParams.get('canceled');

  // ---------- Controle de limite ----------
  const [calculationsUsed, setCalculationsUsed] = useState(0);
  const [showLimitModal, setShowLimitModal] = useState(false);
  const [hasUnlimitedAccess, setHasUnlimitedAccess] = useState(false);
  const [isCheckoutLoading, setIsCheckoutLoading] = useState(false);
  const [customerPortalUrl, setCustomerPortalUrl] = useState<string | null>(null);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  const [showCanceledMessage, setShowCanceledMessage] = useState(false);
  const MAX_CALCULATIONS = 5;

  // Opções de impostos predefinidas
  const impostosOpcoes = {
    simples: { label: 'Simples Nacional', valor: '' },
    real: { label: 'Lucro Real', valor: '' },
    presumido: { label: 'Lucro Presumido', valor: '' },
    personalizado: { label: 'Personalizado', valor: '' }
  };

  // Carregar contador e estado de acesso
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('custo-real-pro-usage-count');
      if (saved) {
        setCalculationsUsed(parseInt(saved));
      }

      const unlimitedAccess = localStorage.getItem('custo_real_pro_unlimited');
      setHasUnlimitedAccess(unlimitedAccess === 'true');

      const portalUrl = localStorage.getItem('custo_real_pro_portal_url');
      setCustomerPortalUrl(portalUrl);

      if (canceled === 'true') {
        setShowCanceledMessage(true);
        setTimeout(() => {
          window.history.replaceState({}, '', '/custo-real-pro');
          setShowCanceledMessage(false);
        }, 5000);
      }
    }
  }, [canceled]);

  // Remover o useEffect que atualizava impostos automaticamente
  // useEffect(() => {
  //   if (tipoImposto !== 'personalizado') {
  //     setImpostos(impostosOpcoes[tipoImposto].valor);
  //   }
  // }, [tipoImposto]);

  const handlePaymentSuccess = () => {
    setHasUnlimitedAccess(true);
    setShowSuccessMessage(true);
    const portalUrl = localStorage.getItem('custo_real_pro_portal_url');
    setCustomerPortalUrl(portalUrl);
    window.history.replaceState({}, '', '/custo-real-pro');
    setTimeout(() => {
      setShowSuccessMessage(false);
    }, 5000);
  };

  const openCustomerPortal = async () => {
    try {
      const data = await callEdgeFunction('create-customer-portal', {
        returnUrl: window.location.href
      });
      
      if (data.url) {
        window.open(data.url, '_blank');
      } else {
        alert('Erro ao abrir portal do cliente. Tente novamente.');
      }
    } catch (error) {
      console.error('Erro ao abrir portal:', error);
      alert('Erro ao abrir portal do cliente. Tente novamente.');
    }
  };

  // ---------- Funções originais ----------
  const handleStripeCheckout = async () => {
    setIsCheckoutLoading(true);
    try {
      const baseUrl = window.location.origin;
      const successUrl = `${baseUrl}/custo-real-pro?session_id={CHECKOUT_SESSION_ID}&success=true`;
      const cancelUrl = `${baseUrl}/custo-real-pro?canceled=true`;

      const requestData = {
        mode: 'subscription',
        successUrl,
        cancelUrl,
        productType: 'custo_real_pro',
      };

      const data = await callEdgeFunction('create-checkout-session', requestData);

      if (data.status === 'error') {
        throw new Error(data.details || data.error || 'Erro desconhecido');
      }

      if (!data.url) {
        throw new Error('URL de checkout não foi gerada');
      }

      if (data.sessionId) {
        localStorage.setItem('stripe_session_id', data.sessionId);
      }

      window.location.href = data.url;
    } catch (error: any) {
      alert(`Erro ao processar pagamento. Tente novamente.\n\nDetalhes: ${error.message}`);
    } finally {
      setIsCheckoutLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(value);
  };

  const formatCurrencyDetailed = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 4,
      maximumFractionDigits: 4,
    }).format(value);
  };

  const unidadesMenores = {
    Kg: { unidade: 'g', multiplicador: 1000 },
    m: { unidade: 'cm', multiplicador: 100 },
    'm²': { unidade: 'cm²', multiplicador: 10000 },
    'm³': { unidade: 'cm³', multiplicador: 1000000 },
    L: { unidade: 'ml', multiplicador: 1000 },
    g: { unidade: 'g', multiplicador: 1 },
    cm: { unidade: 'cm', multiplicador: 1 },
    'cm²': { unidade: 'cm²', multiplicador: 1 },
    'cm³': { unidade: 'cm³', multiplicador: 1 },
    ml: { unidade: 'ml', multiplicador: 1 },
    unidade: { unidade: 'unidade', multiplicador: 1 },
  };

  const calcularCustosFixos = () => {
    const total =
      parseFloat(custosFixos.agua || '0') +
      parseFloat(custosFixos.energia || '0') +
      parseFloat(custosFixos.aluguel || '0') +
      parseFloat(custosFixos.internet || '0') +
      parseFloat(custosFixos.outros || '0');

    const dias = parseFloat(custosFixos.diasTrabalhados || '22');
    const horas = parseFloat(custosFixos.horasPorDia || '8');

    const custoPorMinuto = total / dias / horas / 60;
    const custoPorHora = custoPorMinuto * 60;

    setResultadosCustosFixos({
      total,
      custoPorMinuto,
      custoPorHora,
    });
  };

  const calcularCustosVariaveis = () => {
    const totalCustosVariaveis =
      parseFloat(custosVariaveis.combustivel || '0') +
      parseFloat(custosVariaveis.manutencao || '0') +
      parseFloat(custosVariaveis.transporte || '0') +
      parseFloat(custosVariaveis.outros || '0');

    const totalMateriais = materiais.reduce((sum, material) => sum + material.custoProporcional, 0);
    const totalGeral = totalCustosVariaveis + totalMateriais;
    const quantidadeProduzida = parseFloat(custosVariaveis.quantidadeProduzida || '1');
    const custoPorUnidade = totalGeral / quantidadeProduzida;

    setResultadosCustosVariaveis({
      totalCustosVariaveis,
      totalMateriais,
      totalGeral,
      custoPorUnidade,
    });

    setCustoTotalMateriais(totalMateriais);
  };

  const calcularSalario = () => {
    const salario = parseFloat(salarioDesejado.salarioPretendido || '0');
    const dias = parseFloat(salarioDesejado.diasTrabalhados || '22');
    const horas = parseFloat(salarioDesejado.horasPorDia || '8');

    const totalHoras = dias * horas;
    const valorPorHora = salario / totalHoras;
    const valorPorMinuto = valorPorHora / 60;

    setResultadosSalario({
      valorPorHora,
      valorPorMinuto,
    });
  };

  const adicionarMaterial = () => {
    const novoMaterial: Material = {
      id: Date.now().toString(),
      nome: '',
      unidade: 'unidade',
      quantidadeInsumo: '',
      precoInsumo: '',
      quantidadeUtilizada: '',
      precoPorUnidadeMaior: 0,
      precoPorUnidadeMenor: 0,
      custoProporcional: 0,
    };
    setMateriais([...materiais, novoMaterial]);
  };

  const removerMaterial = (id: string) => {
    setMateriais(materiais.filter((m) => m.id !== id));
  };

  const atualizarMaterial = (id: string, campo: keyof Material, valor: string) => {
    setMateriais(
      materiais.map((m) => {
        if (m.id === id) {
          const materialAtualizado = { ...m, [campo]: valor };
          if (
            campo === 'quantidadeInsumo' ||
            campo === 'precoInsumo' ||
            campo === 'quantidadeUtilizada' ||
            campo === 'unidade'
          ) {
            const quantidade = parseFloat(materialAtualizado.quantidadeInsumo || '0');
            const preco = parseFloat(materialAtualizado.precoInsumo || '0');
            const quantidadeUtilizada = parseFloat(materialAtualizado.quantidadeUtilizada || '0');

            if (quantidade > 0 && preco > 0) {
              const unidadeMenor = unidadesMenores[materialAtualizado.unidade];
              materialAtualizado.precoPorUnidadeMaior = preco / quantidade;
              materialAtualizado.precoPorUnidadeMenor = materialAtualizado.precoPorUnidadeMaior / unidadeMenor.multiplicador;
              materialAtualizado.custoProporcional = materialAtualizado.precoPorUnidadeMenor * quantidadeUtilizada;
            } else {
              materialAtualizado.precoPorUnidadeMaior = 0;
              materialAtualizado.precoPorUnidadeMenor = 0;
              materialAtualizado.custoProporcional = 0;
            }
          }
          return materialAtualizado;
        }
        return m;
      })
    );
  };

  const calcularPrecoVenda = () => {
    if (!hasUnlimitedAccess && calculationsUsed >= MAX_CALCULATIONS) {
      setShowLimitModal(true);
      return;
    }

    const tempo = parseFloat(tempoProducao || '0');
    const lucro = parseFloat(lucroDesejado || '0');
    const taxasMarketplace = parseFloat(taxasMarketplaces || '0');
    const impostosPercent = parseFloat(impostos || '0');

    const hasSignificantData =
      tempo > 0 ||
      custoTotalMateriais > 0 ||
      (resultadosCustosFixos && resultadosCustosFixos.total > 0) ||
      (resultadosCustosVariaveis && resultadosCustosVariaveis.totalGeral > 0);

    if (!hasUnlimitedAccess && hasSignificantData) {
      const newCount = calculationsUsed + 1;
      setCalculationsUsed(newCount);
      if (typeof window !== 'undefined') {
        localStorage.setItem('custo-real-pro-usage-count', newCount.toString());
      }
    }

    const custosFixosPorMinuto = resultadosCustosFixos?.custoPorMinuto || 0;
    const custosVariaveisPorUnidade = resultadosCustosVariaveis?.custoPorUnidade || 0;
    const salarioPorMinuto = resultadosSalario?.valorPorMinuto || 0;

    const custoMaoDeObra = salarioPorMinuto * tempo;
    const custosFixosTotal = custosFixosPorMinuto * tempo;
    const custosVariaveisTotal = custosVariaveisPorUnidade;

    const custoTotalProducao = custoTotalMateriais + custoMaoDeObra + custosFixosTotal + custosVariaveisTotal;

    // Cálculo do lucro baseado no método escolhido
    let valorLucro = 0;
    let percentualLucroReal = 0;

    if (tipoLucro === 'percentual') {
      if (metodoCalculo === 'margem') {
        // Margem: lucro sobre o custo
        valorLucro = (custoTotalProducao * lucro) / 100;
        percentualLucroReal = lucro;
      } else {
        // Markup: lucro sobre o preço de venda
        // Preço = Custo / (1 - Markup/100)
        // Lucro = Preço - Custo
        const precoComMarkup = custoTotalProducao / (1 - lucro / 100);
        valorLucro = precoComMarkup - custoTotalProducao;
        percentualLucroReal = custoTotalProducao > 0 ? (valorLucro / custoTotalProducao) * 100 : 0;
      }
    } else {
      valorLucro = lucro;
      percentualLucroReal = custoTotalProducao > 0 ? (valorLucro / custoTotalProducao) * 100 : 0;
    }

    // Cálculo das taxas de marketplaces
    let valorTaxasMarketplaces = 0;
    if (tipoTaxasMarketplaces === 'percentual') {
      valorTaxasMarketplaces = (custoTotalProducao * taxasMarketplace) / 100;
    } else {
      valorTaxasMarketplaces = taxasMarketplace;
    }

    const valorImpostos = (custoTotalProducao * impostosPercent) / 100;
    const precoVendaFinal = custoTotalProducao + valorLucro + valorTaxasMarketplaces + valorImpostos;

    setResultadoFinal({
      custoTotalProducao,
      custoMateriais: custoTotalMateriais,
      custoMaoDeObra,
      custosFixos: custosFixosTotal,
      custosVariaveis: custosVariaveisTotal,
      valorLucro,
      percentualLucro: percentualLucroReal,
      valorImpostos,
      precoVendaFinal,
    });
  };

  const limparTodosCampos = () => {
    setCustosFixos({
      agua: '',
      energia: '',
      aluguel: '',
      internet: '',
      outros: '',
      diasTrabalhados: '',
      horasPorDia: '',
    });
    setCustosVariaveis({
      combustivel: '',
      manutencao: '',
      transporte: '',
      outros: '',
      quantidadeProduzida: '',
      unidadeMedida: 'unidade',
    });
    setSalarioDesejado({
      salarioPretendido: '',
      diasTrabalhados: '',
      horasPorDia: '',
    });
    setMateriais([]);
    setTempoProducao('');
    setLucroDesejado('');
    setTipoLucro('percentual');
    setMetodoCalculo('margem');
    setTaxasMarketplaces('');
    setTipoTaxasMarketplaces('percentual');
    setImpostos('');
    setTipoImposto('simples');
    setResultadosCustosFixos(null);
    setResultadosCustosVariaveis(null);
    setResultadosSalario(null);
    setCustoTotalMateriais(0);
    setResultadoFinal(null);
  };

  const remainingCalculations = MAX_CALCULATIONS - calculationsUsed;

  return (
    <>
      <div className="min-h-screen" style={{ backgroundColor: '#F2F2F2' }}>
        {/* Header */}
        <div className="bg-white shadow-lg">
          <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-gray-800">LucraMax</h1>
                <p className="text-lg text-gray-600 mt-2">Calcule com Precisão o Valor Real do Seu Produto</p>
              </div>

              {/* Botão Portal do Cliente */}
              {hasUnlimitedAccess && (
                <button
                  onClick={openCustomerPortal}
                  className="bg-purple-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors flex items-center space-x-2"
                >
                  <i className="ri-settings-3-line"></i>
                  <span>Gerenciar Assinatura</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Mensagem de Sucesso */}
        {showSuccessMessage && (
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                  <i className="ri-check-line text-green-600"></i>
                </div>
                <div>
                  <h3 className="font-semibold text-green-800">🎉 Pagamento Confirmado!</h3>
                  <p className="text-sm text-green-700">
                    Acesso ilimitado ativado com sucesso. Agora você pode calcular sem limites!
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Mensagem de Cancelamento */}
        {showCanceledMessage && (
          <div className="max-w-7xl mx-auto px-4 py-4">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center">
                  <i className="ri-information-line text-yellow-600"></i>
                </div>
                <div>
                  <h3 className="font-semibold text-yellow-800">Pagamento Cancelado</h3>
                  <p className="text-sm text-yellow-700">
                    Você cancelou o processo de pagamento. Você ainda pode assinar quando quiser.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Indicador de Status */}
        <div className="max-w-7xl mx-auto px-4 py-4">
          {hasUnlimitedAccess ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                    <i className="ri-vip-crown-line text-green-600 text-lg"></i>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">Versão Completa Ativa</h3>
                    <p className="text-sm text-gray-600">
                      Cálculos ilimitados • Todas as funcionalidades desbloqueadas
                    </p>
                  </div>
                </div>
                <button
                  onClick={openCustomerPortal}
                  className="bg-green-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors flex items-center space-x-2"
                >
                  <i className="ri-settings-3-line"></i>
                  <span className="hidden sm:inline">Gerenciar</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <i className="ri-calculator-line text-blue-600 text-lg"></i>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-800">Versão Demonstração</h3>
                    <p className="text-sm text-gray-600">
                      Você tem{' '}
                      <span className="font-bold text-blue-600">{remainingCalculations}</span>{' '}
                      cálculos restantes
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="flex space-x-1">
                    {Array.from({ length: MAX_CALCULATIONS }).map((_, index) => (
                      <div
                        key={index}
                        className={`w-2 lg:w-3 h-2 lg:h-3 rounded-full ${
                          index < calculationsUsed ? 'bg-red-400' : 'bg-green-400'
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    onClick={handleStripeCheckout}
                    disabled={isCheckoutLoading}
                    className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-3 lg:px-4 py-2 rounded-lg text-xs lg:text-sm font-medium hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-1 lg:space-x-2"
                  >
                    {isCheckoutLoading ? (
                      <>
                        <div className="w-3 lg:w-4 h-3 lg:h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span className="hidden sm:inline">Carregando...</span>
                      </>
                    ) : (
                      <>
                        <i className="ri-vip-crown-line text-sm lg:text-base"></i>
                        <span className="hidden sm:inline">Versão Sem Limites</span>
                        <span className="sm:hidden">Sem Limites</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Conteúdo Principal */}
        <div className="max-w-7xl mx-auto px-4 py-8">
          {/* Botão Limpar Campos */}
          <div className="mb-6 text-center">
            <button
              onClick={limparTodosCampos}
              className="bg-gray-500 text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-600 transition-colors flex items-center space-x-2 mx-auto"
            >
              <i className="ri-refresh-line"></i>
              <span>Limpar Todos os Campos</span>
            </button>
          </div>

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Coluna Esquerda */}
            <div className="space-y-6">
              {/* 1. Custos Fixos */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <h2 className="text-lg font-semibold text-blue-700">Custos Fixos</h2>
                  <div className="relative group">
                    <i className="ri-question-line text-blue-500 cursor-help"></i>
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity w-64 z-10">
                      Cálculo por minuto: Total de custos fixos ÷ dias úteis ÷ horas por dia ÷ 60 minutos
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Água (R$)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={custosFixos.agua}
                      onChange={(e) => setCustosFixos((prev) => ({ ...prev, agua: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      placeholder="0,00"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Energia Elétrica (R$)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={custosFixos.energia}
                      onChange={(e) => setCustosFixos((prev) => ({ ...prev, energia: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      placeholder="0,00"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Aluguel (R$)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={custosFixos.aluguel}
                      onChange={(e) => setCustosFixos((prev) => ({ ...prev, aluguel: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      placeholder="0,00"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Internet (R$)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={custosFixos.internet}
                      onChange={(e) => setCustosFixos((prev) => ({ ...prev, internet: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      placeholder="0,00"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Outros (R$)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={custosFixos.outros}
                      onChange={(e) => setCustosFixos((prev) => ({ ...prev, outros: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      placeholder="0,00"
                    />
                  </div>
                </div>

                <button
                  onClick={calcularCustosFixos}
                  className="w-full bg-blue-500 text-white py-2 rounded-lg font-medium hover:bg-blue-600 transition-colors mb-4"
                >
                  Calcular Total de Custos Fixos
                </button>

                {resultadosCustosFixos && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h3 className="font-semibold text-blue-800 mb-2">
                      Total de Custos Fixos: {formatCurrency(resultadosCustosFixos.total)}
                    </h3>
                    <div className="grid grid-cols-2 gap-4 mb-3">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Dias Trabalhados por Mês</label>
                        <input
                          type="number"
                          min="1"
                          max="31"
                          value={custosFixos.diasTrabalhados}
                          onChange={(e) => setCustosFixos(prev => ({ ...prev, diasTrabalhados: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm placeholder-gray-300"
                          placeholder="Ex: 22"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Horas Trabalhadas por Dia</label>
                        <input
                          type="number"
                          min="1"
                          max="24"
                          value={custosFixos.horasPorDia}
                          onChange={(e) => setCustosFixos(prev => ({ ...prev, horasPorDia: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm placeholder-gray-300"
                          placeholder="Ex: 8"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <p className="text-green-600 font-medium">
                        Custo por Minuto: {formatCurrency(resultadosCustosFixos.custoPorMinuto)}
                      </p>
                      <p className="text-blue-600 font-medium">
                        Custo por Hora: {formatCurrency(resultadosCustosFixos.custoPorHora)}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* 2. Custos Variáveis + Materiais */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <h2 className="text-lg font-semibold text-blue-700">Custos Variáveis + Materiais</h2>
                  <div className="relative group">
                    <i className="ri-question-line text-blue-500 cursor-help"></i>
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity w-64 z-10">
                      Cálculo por unidade: (Total de custos variáveis + Total de materiais) ÷ Quantidade que será produzida
                    </div>
                  </div>
                </div>

                {/* Quantidade que será produzida - Campo Principal */}
                <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <h3 className="text-md font-medium text-gray-700 mb-3 flex items-center space-x-2">
                    <i className="ri-box-3-line text-yellow-600"></i>
                    <span>Quantidade que Será Produzida</span>
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Quantidade</label>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={custosVariaveis.quantidadeProduzida}
                        onChange={(e) => setCustosVariaveis(prev => ({ ...prev, quantidadeProduzida: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent text-sm placeholder-gray-300"
                        placeholder="Ex: 10"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Unidade de Medida</label>
                      <select
                        value={custosVariaveis.unidadeMedida}
                        onChange={(e) => setCustosVariaveis(prev => ({ ...prev, unidadeMedida: e.target.value as any }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent text-sm"
                      >
                        <option value="unidade">Unidade</option>
                        <option value="Kg">Kg</option>
                        <option value="g">g</option>
                        <option value="m">m</option>
                        <option value="cm">cm</option>
                        <option value="m²">m²</option>
                        <option value="cm²">cm²</option>
                        <option value="m³">m³</option>
                        <option value="cm³">cm³</option>
                        <option value="L">L</option>
                        <option value="ml">ml</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Custos Variáveis */}
                <div className="mb-6">
                  <h3 className="text-md font-medium text-gray-700 mb-3">Custos Variáveis</h3>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Combustível (R$)</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={custosVariaveis.combustivel}
                        onChange={(e) => setCustosVariaveis((prev) => ({ ...prev, combustivel: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        placeholder="0,00"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Manutenção (R$)</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={custosVariaveis.manutencao}
                        onChange={(e) => setCustosVariaveis((prev) => ({ ...prev, manutencao: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        placeholder="0,00"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Transporte (R$)</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={custosVariaveis.transporte}
                        onChange={(e) => setCustosVariaveis((prev) => ({ ...prev, transporte: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        placeholder="0,00"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Outros (R$)</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={custosVariaveis.outros}
                        onChange={(e) => setCustosVariaveis((prev) => ({ ...prev, outros: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        placeholder="0,00"
                      />
                    </div>
                  </div>
                </div>

                {/* Materiais e Insumos */}
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-md font-medium text-gray-700">Materiais e Insumos</h3>
                    <button
                      onClick={adicionarMaterial}
                      className="bg-green-500 text-white px-3 py-1 rounded-lg text-sm font-medium hover:bg-green-600 transition-colors flex items-center space-x-1"
                    >
                      <i className="ri-add-line"></i>
                      <span>Adicionar</span>
                    </button>
                  </div>

                  <div className="space-y-4">
                    {materiais.map((material) => {
                      const unidadeMenor = unidadesMenores[material.unidade];
                      return (
                        <div key={material.id} className="border border-gray-200 rounded-lg p-3 bg-gray-50">
                          {/* Linha 1 */}
                          <div className="grid grid-cols-3 gap-3 mb-3">
                            <div className="col-span-2">
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                Nome do Material
                              </label>
                              <input
                                type="text"
                                value={material.nome}
                                onChange={(e) => atualizarMaterial(material.id, 'nome', e.target.value)}
                                className="w-full px-2 py-1 border border-gray-300 rounded text-xs"
                                placeholder="Ex: Tecido, Tinta"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1">Unidade</label>
                              <select
                                value={material.unidade}
                                onChange={(e) => atualizarMaterial(material.id, 'unidade', e.target.value)}
                                className="w-full px-2 py-1 border border-gray-300 rounded text-xs"
                              >
                                <option value="Kg">Kg</option>
                                <option value="g">g</option>
                                <option value="m">m</option>
                                <option value="cm">cm</option>
                                <option value="m²">m²</option>
                                <option value="cm²">cm²</option>
                                <option value="m³">m³</option>
                                <option value="cm³">cm³</option>
                                <option value="L">L</option>
                                <option value="ml">ml</option>
                                <option value="unidade">unidade</option>
                              </select>
                            </div>
                          </div>

                          {/* Linha 2 */}
                          <div className="grid grid-cols-3 gap-3 mb-3">
                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                Qtd Comprada ({material.unidade})
                              </label>
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={material.quantidadeInsumo}
                                onChange={(e) => atualizarMaterial(material.id, 'quantidadeInsumo', e.target.value)}
                                className="w-full px-2 py-1 border border-gray-300 rounded text-xs"
                                placeholder="0"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                Preço Pago (R$)
                              </label>
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={material.precoInsumo}
                                onChange={(e) => atualizarMaterial(material.id, 'precoInsumo', e.target.value)}
                                className="w-full px-2 py-1 border border-gray-300 rounded text-xs"
                                placeholder="0,00"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-medium text-gray-700 mb-1">
                                Qtd Usada ({unidadeMenor.unidade})
                              </label>
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                value={material.quantidadeUtilizada}
                                onChange={(e) => atualizarMaterial(material.id, 'quantidadeUtilizada', e.target.value)}
                                className="w-full px-2 py-1 border border-gray-300 rounded text-xs"
                                placeholder="0"
                              />
                            </div>
                          </div>

                          {/* Resultado e Botão Excluir */}
                          <div className="flex justify-between items-center">
                            <div className="text-xs text-green-700 font-medium">
                              Custo: {formatCurrency(material.custoProporcional)}
                            </div>
                            <button
                              onClick={() => removerMaterial(material.id)}
                              className="text-red-500 hover:text-red-700 text-xs flex items-center space-x-1"
                            >
                              <i className="ri-delete-bin-line"></i>
                              <span>Excluir</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <button
                  onClick={calcularCustosVariaveis}
                  className="w-full bg-blue-500 text-white py-2 rounded-lg font-medium hover:bg-blue-600 transition-colors mb-4"
                >
                  Calcular Total de Custos Variáveis
                </button>

                {resultadosCustosVariaveis && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <h3 className="font-semibold text-blue-800 mb-2">
                      Total de Custos Variáveis: {formatCurrency(resultadosCustosVariaveis.totalGeral)}
                    </h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-blue-600">Custos Variáveis:</span>
                        <span className="font-medium">{formatCurrency(resultadosCustosVariaveis.totalCustosVariaveis)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-blue-600">Materiais:</span>
                        <span className="font-medium">{formatCurrency(resultadosCustosVariaveis.totalMateriais)}</span>
                      </div>
                      <div className="flex justify-between border-t pt-2">
                        <span className="text-blue-600">Total Geral:</span>
                        <span className="font-semibold">{formatCurrency(resultadosCustosVariaveis.totalGeral)}</span>
                      </div>
                      <div className="bg-green-100 border border-green-200 rounded p-2 mt-3">
                        <p className="text-green-700 font-medium text-center">
                          Custo por {custosVariaveis.unidadeMedida}: {formatCurrency(resultadosCustosVariaveis.custoPorUnidade)}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Cálculo do Salário Desejado */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <h2 className="text-lg font-semibold text-purple-700">Cálculo do Salário Desejado</h2>
                  <div className="relative group">
                    <i className="ri-question-line text-purple-500 cursor-help"></i>
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity w-64 z-10">
                      Defina quanto quer ganhar por mês e quantas horas pretende trabalhar. A calculadora mostrará quanto vale cada hora e minuto do seu tempo.
                    </div>
                  </div>
                </div>

                <div className="space-y-4 mb-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Salário Pretendido (R$)</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={salarioDesejado.salarioPretendido}
                      onChange={(e) => setSalarioDesejado((prev) => ({ ...prev, salarioPretendido: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                      placeholder="0,00"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Quantos Dias Trabalhará no Mês</label>
                      <input
                        type="number"
                        min="1"
                        max="31"
                        value={salarioDesejado.diasTrabalhados}
                        onChange={(e) => setSalarioDesejado(prev => ({ ...prev, diasTrabalhados: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm placeholder-gray-300"
                        placeholder="Ex: 22"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Quantas Horas Trabalhará por Dia</label>
                      <input
                        type="number"
                        min="1"
                        max="24"
                        value={salarioDesejado.horasPorDia}
                        onChange={(e) => setSalarioDesejado(prev => ({ ...prev, horasPorDia: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm placeholder-gray-300"
                        placeholder="Ex: 8"
                      />
                    </div>
                  </div>
                </div>

                <button
                  onClick={calcularSalario}
                  className="w-full bg-purple-500 text-white py-2 rounded-lg font-medium hover:bg-purple-600 transition-colors mb-4"
                >
                  Calcular Valor por Hora e Minuto
                </button>

                {resultadosSalario && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="space-y-2">
                      <p className="text-green-700 font-medium">
                        💰 Valor por hora: {formatCurrency(resultadosSalario.valorPorHora)}
                      </p>
                      <p className="text-green-700 font-medium">
                        ⏱️ Valor por minuto: {formatCurrency(resultadosSalario.valorPorMinuto)}
                      </p>
                    </div>
                    <p className="text-sm text-green-600 mt-3">
                      💡 Este valor será automaticamente incorporado ao preço final, com base no tempo gasto na produção do produto.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Coluna Direita */}
            <div className="space-y-6">
              {/* Dados Principais do Cálculo */}
              <div className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex items-center space-x-2 mb-4">
                  <h2 className="text-lg font-semibold text-gray-800">Dados Principais do Cálculo</h2>
                  <div className="relative group">
                    <i className="ri-question-line text-gray-500 cursor-help"></i>
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity w-64 z-10">
                      Insira o tempo de produção em minutos, defina sua margem de lucro (em % ou valor fixo) e impostos para calcular o preço final de venda.
                    </div>
                  </div>
                </div>

                {resultadosSalario && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                    <h3 className="font-medium text-blue-800 mb-2">💼 Valor da Mão de Obra</h3>
                    <p className="text-blue-700">Mostra: {formatCurrency(resultadosSalario.valorPorHora)}/hora</p>
                  </div>
                )}

                <div className="space-y-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Tempo Gasto para Produzir (minutos)</label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={tempoProducao}
                      onChange={(e) => setTempoProducao(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                      placeholder="0"
                    />
                  </div>

                  {/* Método de Cálculo */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Método de Cálculo</label>
                    <div className="flex space-x-2">
                      <button
                        type="button"
                        onClick={() => setMetodoCalculo('margem')}
                        className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                          metodoCalculo === 'margem'
                            ? 'bg-purple-500 text-white'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                      >
                        Margem
                      </button>
                      <button
                        type="button"
                        onClick={() => setMetodoCalculo('markup')}
                        className={`flex-1 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                          metodoCalculo === 'markup'
                            ? 'bg-purple-500 text-white'
                            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                        }`}
                      >
                        Markup
                      </button>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      {metodoCalculo === 'margem' 
                        ? 'Margem: lucro calculado sobre o custo total'
                        : 'Markup: lucro calculado sobre o preço de venda'
                      }
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Lucro Desejado</label>
                    <div className="flex space-x-2">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={lucroDesejado}
                        onChange={(e) => setLucroDesejado(e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-sm"
                        placeholder="0"
                      />
                      <select
                        value={tipoLucro}
                        onChange={(e) => setTipoLucro(e.target.value as 'percentual' | 'valor')}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 text-sm"
                      >
                        <option value="percentual">%</option>
                        <option value="valor">R$</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Taxas de Marketplaces</label>
                    <div className="flex space-x-2">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={taxasMarketplaces}
                        onChange={(e) => setTaxasMarketplaces(e.target.value)}
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent text-sm"
                        placeholder="0"
                      />
                      <select
                        value={tipoTaxasMarketplaces}
                        onChange={(e) => setTipoTaxasMarketplaces(e.target.value as 'percentual' | 'valor')}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 text-sm"
                      >
                        <option value="percentual">%</option>
                        <option value="valor">R$</option>
                      </select>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      Taxas cobradas por plataformas como Mercado Livre, Amazon, etc.
                    </p>
                  </div>

                  {/* Impostos Estruturados */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Impostos</label>
                    <div className="space-y-2">
                      <select
                        value={tipoImposto}
                        onChange={(e) => setTipoImposto(e.target.value as any)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm"
                      >
                        <option value="simples">Simples Nacional</option>
                        <option value="real">Lucro Real</option>
                        <option value="presumido">Lucro Presumido</option>
                        <option value="personalizado">Personalizado</option>
                      </select>
                      
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={impostos}
                        onChange={(e) => setImpostos(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-sm"
                        placeholder="Digite a % de impostos"
                      />
                      
                      <div className="bg-red-50 border border-red-200 rounded-lg p-2">
                        <p className="text-xs text-red-700">
                          <strong>{impostosOpcoes[tipoImposto].label}:</strong> {impostos || '0'}% sobre o custo total
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={calcularPrecoVenda}
                  disabled={!hasUnlimitedAccess && remainingCalculations <= 0}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-600 text-white py-4 px-6 rounded-lg font-bold text-lg hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                >
                  <i className="ri-calculator-line text-xl"></i>
                  <span>CALCULAR PREÇO DE VENDA</span>
                </button>
              </div>

              {/* Resultados Finais */}
              {resultadoFinal && (
                <div className="space-y-4">
                  {/* Card 1: Custo Total de Produção */}
                  <div className="bg-white rounded-lg shadow-lg p-6">
                    <h3 className="text-lg font-semibold text-blue-800 mb-4">📊 Custo Total de Produção</h3>
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <p className="text-sm text-blue-600">Materiais e Insumos</p>
                        <p className="font-semibold text-blue-800">{formatCurrency(resultadoFinal.custoMateriais)}</p>
                      </div>
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <p className="text-sm text-blue-600">Mão de Obra</p>
                        <p className="font-semibold text-blue-800">{formatCurrency(resultadoFinal.custoMaoDeObra)}</p>
                      </div>
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <p className="text-sm text-blue-600">Custos Fixos</p>
                        <p className="font-semibold text-blue-800">{formatCurrency(resultadoFinal.custosFixos)}</p>
                      </div>
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <p className="text-sm text-blue-600">Custos Variáveis</p>
                        <p className="font-semibold text-blue-800">{formatCurrency(resultadoFinal.custosVariaveis)}</p>
                      </div>
                    </div>
                    <div className="bg-blue-900 rounded-lg p-4 text-center">
                      <p className="text-white font-bold text-lg">CUSTO TOTAL: {formatCurrency(resultadoFinal.custoTotalProducao)}</p>
                    </div>
                  </div>

                  {/* Card 2: Lucro por Venda */}
                  <div className="bg-white rounded-lg shadow-lg p-6">
                    <h3 className="text-lg font-semibold text-purple-800 mb-4">💰 Lucro por Venda</h3>
                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-purple-600">Método:</span>
                        <span className="font-semibold text-purple-800 capitalize">{metodoCalculo}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-purple-600">Lucro em R$:</span>
                        <span className="font-semibold text-purple-800">{formatCurrency(resultadoFinal.valorLucro)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-purple-600">Lucro em % (sobre custo):</span>
                        <span className="font-semibold text-purple-800">{resultadoFinal.percentualLucro.toFixed(2)}%</span>
                      </div>
                      {resultadoFinal.valorImpostos > 0 && (
                        <div className="flex justify-between">
                          <span className="text-purple-600">Impostos:</span>
                          <span className="font-semibold text-purple-800">{formatCurrency(resultadoFinal.valorImpostos)}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Card 3: Preço de Venda Sugerido */}
                  <div className="bg-white rounded-lg shadow-lg p-6">
                    <h3 className="text-lg font-semibold text-green-800 mb-4 text-center">🎯 Preço de Venda Sugerido</h3>
                    <div className="bg-gradient-to-r from-green-500 to-emerald-600 rounded-lg p-6 text-center">
                      <p className="text-white text-3xl font-bold">{formatCurrency(resultadoFinal.precoVendaFinal)}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ backgroundColor: '#D9D9D9' }} className="mt-12">
          <div className="max-w-7xl mx-auto px-4 py-8 text-center">
            <p className="text-gray-700 font-medium">
              Com LucraMax, você precifica com confiança e lucra de verdade
            </p>
          </div>
        </div>

        {/* Modal de Limite Atingido */}
        {showLimitModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 shadow-2xl">
              <div className="text-center">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="ri-error-warning-line text-red-500 text-2xl"></i>
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Limite de Cálculos Atingido</h3>
                <p className="text-gray-600 mb-4">
                  Você já utilizou seus 5 cálculos gratuitos. Para continuar usando a calculadora sem limites, assine a versão
                  completa.
                </p>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                  <div className="flex items-center justify-center space-x-2 mb-2">
                    <i className="ri-price-tag-3-line text-green-600"></i>
                    <span className="font-semibold text-green-800">Oferta Especial</span>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">R$ 9,90/mês</div>
                    <div className="text-sm text-green-700">Preço promocional</div>
                  </div>
                </div>
                <div className="space-y-3">
                  <button
                    onClick={() => {
                      setShowLimitModal(false);
                      handleStripeCheckout();
                    }}
                    disabled={isCheckoutLoading}
                    className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-3 px-6 rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                  >
                    {isCheckoutLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <span>Carregando...</span>
                      </>
                    ) : (
                      <>
                        <i className="ri-vip-crown-line"></i>
                        <span>Assinar Versão Sem Limites</span>
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => setShowLimitModal(false)}
                    className="w-full bg-gray-200 text-gray-700 py-3 px-6 rounded-lg font-medium hover:bg-gray-300 transition-all"
                  >
                    Fechar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Handler de Sucesso do Pagamento */}
      {sessionId && success === 'true' && (
        <PaymentSuccessHandlerCRP sessionId={sessionId} onSuccess={handlePaymentSuccess} />
      )}
    </>
  );
}

export default function CustoRealPro() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-gray-100 flex items-center justify-center">
          <div className="text-center">
            <div className="w-8 h-8 border border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Carregando...</p>
          </div>
        </div>
      }
    >
      <CustoRealProContent />
    </Suspense>
  );
}
