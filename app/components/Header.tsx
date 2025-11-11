
import Link from 'next/link';

export default function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-sm shadow-lg z-50">
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <Link href="/" className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center overflow-hidden shadow-lg">
              <img 
                src="https://static.readdy.ai/image/6374bff785b142f489b0efe6f2751573/918963dfc04976efb836a27684930e30.png" 
                alt="LucraMax"
                className="w-full h-full object-cover"
              />
            </div>
            <span className="font-['Pacifico'] text-xl text-gray-800">LucraMax</span>
          </Link>
          
          <nav className="flex items-center space-x-6">
            <Link 
              href="/custo-real-pro" 
              className="text-gray-700 hover:text-blue-600 font-medium transition-colors"
            >
              Calculadora
            </Link>
            <Link 
              href="/dashboard" 
              className="bg-blue-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Dashboard
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
