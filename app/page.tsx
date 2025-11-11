
import Link from 'next/link';
import Header from './components/Header';

export default function Home() {
  return (
    <>
      <Header />

      <main className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 pt-20">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 py-12 lg:py-16">
          <div className="text-center">
            {/* Logo Principal */}
            <div className="flex justify-center mb-8">
              <div className="w-28 h-28 lg:w-36 lg:h-36 rounded-3xl flex items-center justify-center shadow-2xl overflow-hidden bg-white border-4 border-blue-100 transform hover:scale-105 transition-all duration-300">
                <img 
                  src="https://static.readdy.ai/image/6374bff785b142f489b0efe6f2751573/918963dfc04976efb836a27684930e30.png" 
                  alt="LucraMax"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <h1 className="text-5xl lg:text-7xl font-bold text-gray-800 mb-6">
              <span className="font-['Pacifico'] bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">LucraMax</span>
            </h1>
            
            <p className="text-2xl lg:text-3xl text-gray-700 mb-6 max-w-4xl mx-auto font-semibold">
              Calcule com Precisão o Valor Real do Seu Produto
            </p>
            
            <p className="text-lg lg:text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              A calculadora mais completa e profissional para precificar seus produtos considerando 
              <span className="font-semibold text-blue-600"> todos os custos</span>: 
              materiais, mão de obra, custos fixos, variáveis e margem de lucro desejada.
            </p>

            {/* Badges de Credibilidade */}
            <div className="flex flex-wrap justify-center gap-4 mb-8">
              <div className="bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg border border-green-200">
                <span className="text-green-600 font-semibold text-sm">✅ Usado por +10.000 empreendedores</span>
              </div>
              <div className="bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg border border-blue-200">
                <span className="text-blue-600 font-semibold text-sm">⚡ Resultado em 3 minutos</span>
              </div>
              <div className="bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full shadow-lg border border-purple-200">
                <span className="text-purple-600 font-semibold text-sm">🎯 Precisão de 99%</span>
              </div>
            </div>
          </div>
        </section>

        {/* Seção de Urgência */}
        <section className="bg-gradient-to-r from-red-500 to-orange-500 py-8 mb-12">
          <div className="max-w-6xl mx-auto px-4 text-center">
            <div className="bg-white/20 backdrop-blur-sm rounded-xl p-6 border border-white/30">
              <h3 className="text-2xl font-bold text-white mb-3">
                ⚠️ PARE de Vender no Prejuízo!
              </h3>
              <p className="text-white/90 text-lg mb-4">
                <span className="font-bold">87% dos empreendedores</span> precificam errado e perdem dinheiro todos os dias
              </p>
              <p className="text-white font-semibold">
                💡 Descubra AGORA se você está cobrando o preço certo!
              </p>
            </div>
          </div>
        </section>

        {/* Botões Principais */}
        <section className="max-w-4xl mx-auto px-4 mb-16">
          <div className="text-center space-y-6">
            <Link 
              href="/custo-real-pro"
              className="inline-block bg-gradient-to-r from-blue-500 via-purple-600 to-pink-600 text-white px-12 py-5 rounded-2xl font-bold text-xl hover:shadow-2xl transition-all transform hover:scale-105 hover:-translate-y-1 duration-300 relative overflow-hidden group"
            >
              <span className="relative z-10 flex items-center space-x-3">
                <i className="ri-calculator-line text-xl"></i>
                <span>🚀 Começar Cálculo GRATUITO</span>
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-pink-600 via-purple-600 to-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </Link>
            
            <div className="bg-white/90 backdrop-blur-sm rounded-xl p-4 max-w-md mx-auto shadow-lg border border-gray-200">
              <p className="text-sm text-gray-700 font-medium mb-2">
                🎁 <span className="text-green-600 font-bold">5 CÁLCULOS GRATUITOS</span>
              </p>
              <p className="text-xs text-gray-500">
                ✅ Sem cadastro • ✅ Sem cartão • ✅ Resultado instantâneo
              </p>
            </div>

            <div className="pt-4">
              <Link
                href="/dashboard"
                className="inline-flex items-center space-x-2 bg-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-purple-700 transition-all"
              >
                <i className="ri-dashboard-line"></i>
                <span>Verificar Assinatura</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Features Section Melhorada */}
        <section className="max-w-7xl mx-auto px-4 py-16">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-bold text-gray-800 mb-6">
              Por que o <span className="text-blue-600">LucraMax</span> é Diferente?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Não é apenas uma calculadora. É o sistema completo que garante sua lucratividade.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="bg-white rounded-2xl shadow-xl p-8 text-center hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <i className="ri-calculator-line text-white text-3xl"></i>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Cálculo 100% Completo</h3>
              <p className="text-gray-600 leading-relaxed">
                Considera <span className="font-semibold text-blue-600">TODOS os custos</span>: materiais, mão de obra, custos fixos, variáveis e impostos
              </p>
              <div className="mt-4 text-green-600 font-semibold">
                ✅ Zero chance de erro
              </div>
            </div>

            {/* Feature 2 */}
            <div className="bg-white rounded-2xl shadow-xl p-8 text-center hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100">
              <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-green-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <i className="ri-money-dollar-circle-line text-white text-3xl"></i>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Lucro Garantido</h3>
              <p className="text-gray-600 leading-relaxed">
                Defina sua margem de lucro e <span className="font-semibold text-green-600">garanta</span> a rentabilidade do seu negócio
              </p>
              <div className="mt-4 text-green-600 font-semibold">
                💰 Nunca mais venda no prejuízo
              </div>
            </div>

            {/* Feature 3 */}
            <div className="bg-white rounded-2xl shadow-xl p-8 text-center hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100">
              <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <i className="ri-time-line text-white text-3xl"></i>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Super Rápido</h3>
              <p className="text-gray-600 leading-relaxed">
                Interface intuitiva que calcula o preço ideal em <span className="font-semibold text-purple-600">menos de 3 minutos</span>
              </p>
              <div className="mt-4 text-green-600 font-semibold">
                ⚡ Resultado instantâneo
              </div>
            </div>

            {/* Feature 4 */}
            <div className="bg-white rounded-2xl shadow-xl p-8 text-center hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100">
              <div className="w-20 h-20 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <i className="ri-pie-chart-line text-white text-3xl"></i>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Análise Profissional</h3>
              <p className="text-gray-600 leading-relaxed">
                Veja a <span className="font-semibold text-orange-600">composição detalhada</span> dos custos e tome decisões inteligentes
              </p>
              <div className="mt-4 text-green-600 font-semibold">
                📊 Relatório completo
              </div>
            </div>

            {/* Feature 5 */}
            <div className="bg-white rounded-2xl shadow-xl p-8 text-center hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100">
              <div className="w-20 h-20 bg-gradient-to-br from-red-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <i className="ri-shield-check-line text-white text-3xl"></i>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Proteção Total</h3>
              <p className="text-gray-600 leading-relaxed">
                Evite prejuízos com <span className="font-semibold text-red-600">cálculos precisos</span> e metodologia comprovada
              </p>
              <div className="mt-4 text-green-600 font-semibold">
                🛡️ Segurança financeira
              </div>
            </div>

            {/* Feature 6 */}
            <div className="bg-white rounded-2xl shadow-xl p-8 text-center hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100">
              <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <i className="ri-trophy-line text-white text-3xl"></i>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Nível Profissional</h3>
              <p className="text-gray-600 leading-relaxed">
                Ferramenta usada por <span className="font-semibold text-indigo-600">empreendedores de sucesso</span> para maximizar lucros
              </p>
              <div className="mt-4 text-green-600 font-semibold">
                🏆 Resultados comprovados
              </div>
            </div>
          </div>
        </section>

        {/* Seção de Prova Social */}
        <section className="bg-gradient-to-r from-gray-50 to-blue-50 py-16">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-800 mb-4">
                Veja o que nossos usuários estão dizendo
              </h2>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              {/* Depoimento 1 */}
              <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                    M
                  </div>
                  <div className="ml-3">
                    <h4 className="font-semibold text-gray-800">Maria Silva</h4>
                    <p className="text-sm text-gray-500">Artesã</p>
                  </div>
                </div>
                <p className="text-gray-600 italic">
                  "Descobri que estava vendendo 40% abaixo do preço! Agora meu lucro triplicou. Ferramenta incrível!"
                </p>
                <div className="flex text-yellow-400 mt-3">
                  ⭐⭐⭐⭐⭐
                </div>
              </div>

              {/* Depoimento 2 */}
              <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">
                    J
                  </div>
                  <div className="ml-3">
                    <h4 className="font-semibold text-gray-800">João Santos</h4>
                    <p className="text-sm text-gray-500">Confeiteiro</p>
                  </div>
                </div>
                <p className="text-gray-600 italic">
                  "Finalmente entendi todos os meus custos. Agora precificar é fácil e sempre dá lucro!"
                </p>
                <div className="flex text-yellow-400 mt-3">
                  ⭐⭐⭐⭐⭐
                </div>
              </div>

              {/* Depoimento 3 */}
              <div className="bg-white rounded-xl p-6 shadow-lg border border-gray-100">
                <div className="flex items-center mb-4">
                  <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                    A
                  </div>
                  <div className="ml-3">
                    <h4 className="font-semibold text-gray-800">Ana Costa</h4>
                    <p className="text-sm text-gray-500">Designer</p>
                  </div>
                </div>
                <p className="text-gray-600 italic">
                  "Simples, rápido e preciso. Meus preços agora são competitivos e lucrativos!"
                </p>
                <div className="flex text-yellow-400 mt-3">
                  ⭐⭐⭐⭐⭐
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section Melhorada */}
        <section className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 py-20 relative overflow-hidden">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="relative max-w-5xl mx-auto text-center px-4">
            <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6">
              Pare de Perder Dinheiro HOJE!
            </h2>
            <p className="text-xl lg:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto">
              Descubra o valor real do seu produto e <span className="font-bold text-white">garante sua lucratividade</span> em menos de 3 minutos
            </p>
            
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-8 mb-8 border border-white/30">
              <div className="grid md:grid-cols-3 gap-6 text-white">
                <div>
                  <div className="text-3xl font-bold">5</div>
                  <div className="text-blue-100">Cálculos Gratuitos</div>
                </div>
                <div>
                  <div className="text-3xl font-bold">3min</div>
                  <div className="text-blue-100">Resultado Rápido</div>
                </div>
                <div>
                  <div className="text-3xl font-bold">0</div>
                  <div className="text-blue-100">Cadastro Necessário</div>
                </div>
              </div>
            </div>
            
            <Link 
              href="/custo-real-pro"
              className="inline-block bg-white text-blue-600 px-10 py-5 rounded-2xl font-bold text-xl hover:shadow-2xl transition-all transform hover:scale-105 hover:-translate-y-1 duration-300"
            >
              🎯 CALCULAR MEU PREÇO AGORA
            </Link>
            
            <p className="text-blue-100 mt-6 text-lg">
              ⚡ <span className="font-semibold">ATENÇÃO:</span> Oferta por tempo limitado!
            </p>
          </div>
        </section>

        {/* Footer Melhorado */}
        <footer className="bg-gray-900 text-white py-12">
          <div className="max-w-7xl mx-auto px-4">
            <div className="text-center">
              <div className="flex justify-center items-center space-x-4 mb-6">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center overflow-hidden shadow-lg">
                  <img 
                    src="https://static.readdy.ai/image/6374bff785b142f489b0efe6f2751573/918963dfc04976efb836a27684930e30.png" 
                    alt="LucraMax"
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="font-['Pacifico'] text-2xl">LucraMax</span>
              </div>
              <p className="text-gray-400 text-lg mb-4">
                Calcule com Precisão o Valor Real do Seu Produto
              </p>
              <p className="text-gray-500 text-sm">
                © 2024 LucraMax. Transformando empreendedores em empresários lucrativos.
              </p>
            </div>
          </div>
        </footer>
      </main>
    </>
  );
}
