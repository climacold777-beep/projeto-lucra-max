
import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Custo Real Pro - Calculadora de Preços Profissional',
  description: 'Conheça o Valor Real do Seu Produto. Calculadora completa que considera custos fixos, variáveis, materiais, mão de obra, lucro e impostos. Ideal para artesãos e pequenos produtores.',
  keywords: 'calculadora de preços, precificação, custos, artesanato, pequenos produtores, empreendedorismo',
  authors: [{ name: 'Custo Real Pro' }],
  openGraph: {
    title: 'Custo Real Pro - Calculadora de Preços Profissional',
    description: 'Conheça o Valor Real do Seu Produto. Calculadora completa para artesãos e pequenos produtores.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#000000',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
