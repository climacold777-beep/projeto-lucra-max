
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#F2F2F2' }}>
      <div className="text-center">
        <div className="mb-8">
          <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <i className="ri-error-warning-line text-blue-600 text-4xl"></i>
          </div>
          <h1 className="text-4xl font-bold text-gray-800 mb-2">404</h1>
          <h2 className="text-xl font-semibold text-gray-600 mb-4">Página não encontrada</h2>
          <p className="text-gray-500 mb-8 max-w-md mx-auto">
            A página que você está procurando não existe ou foi movida.
          </p>
        </div>
        
        <div className="space-y-4">
          <Link 
            href="/"
            className="inline-flex items-center space-x-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition-all"
          >
            <i className="ri-home-line"></i>
            <span>Voltar ao Início</span>
          </Link>
          
          <div className="block">
            <Link 
              href="/custo-real-pro"
              className="inline-flex items-center space-x-2 bg-white text-gray-700 px-6 py-3 rounded-lg font-medium border border-gray-300 hover:bg-gray-50 transition-all"
            >
              <i className="ri-calculator-line"></i>
              <span>Ir para Calculadora</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
