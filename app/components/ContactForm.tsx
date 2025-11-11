
'use client';

import { useState } from 'react';

interface ContactFormProps {
  isOpen: boolean;
  onClose: () => void;
  formType: 'purchase' | 'demo' | 'support';
}

export default function ContactForm({ isOpen, onClose, formType }: ContactFormProps) {
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    telefone: '',
    empresa: '',
    mensagem: '',
    tipo_contato: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const getFormTitle = () => {
    switch (formType) {
      case 'purchase': return 'Adquirir Versão Ilimitada';
      case 'demo': return 'Solicitar Demo Estendida';
      case 'support': return 'Suporte Técnico';
      default: return 'Entre em Contato';
    }
  };

  const getFormMessage = () => {
    switch (formType) {
      case 'purchase': return 'Preencha seus dados e entraremos em contato via WhatsApp com informações de compra e condições especiais.';
      case 'demo': return 'Solicite uma demo estendida para testar todas as funcionalidades por mais tempo.';
      case 'support': return 'Descreva sua dúvida ou problema e nossa equipe irá ajudá-lo via WhatsApp.';
      default: return 'Como podemos ajudar você?';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Preparar os dados para envio
      const submitData = new URLSearchParams();
      submitData.append('nome', formData.nome);
      submitData.append('email', formData.email);
      submitData.append('telefone', formData.telefone);
      submitData.append('empresa', formData.empresa);
      submitData.append('mensagem', formData.mensagem);
      submitData.append('tipo_contato', getFormTitle());

      const response = await fetch('https://readdy.ai/api/form/d35k3q202086167cqs7g', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: submitData.toString()
      });

      if (response.ok) {
        setSubmitted(true);
      } else {
        throw new Error('Erro no envio');
      }
    } catch (error) {
      alert('Erro ao enviar mensagem. Tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (submitted) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl">
          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="ri-whatsapp-line text-2xl text-green-500"></i>
            </div>
            
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              Mensagem Enviada!
            </h2>
            
            <p className="text-gray-600 mb-6">
              Recebemos sua solicitação e entraremos em contato via WhatsApp o mais breve possível.
            </p>

            <button
              onClick={() => {
                setSubmitted(false);
                setFormData({ nome: '', email: '', telefone: '', empresa: '', mensagem: '', tipo_contato: '' });
                onClose();
              }}
              className="w-full bg-green-500 text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-600 transition-colors flex items-center justify-center space-x-2"
            >
              <i className="ri-whatsapp-line w-4 h-4 flex items-center justify-center"></i>
              <span>Aguardar WhatsApp</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-800">
            {getFormTitle()}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
          >
            ×
          </button>
        </div>

        <div className="flex items-center space-x-2 mb-4 p-3 bg-green-50 rounded-lg border border-green-200">
          <i className="ri-whatsapp-line text-green-600 w-5 h-5 flex items-center justify-center"></i>
          <p className="text-green-700 text-sm">
            Responderemos via WhatsApp em até 24 horas
          </p>
        </div>

        <p className="text-gray-600 mb-6 text-sm">
          {getFormMessage()}
        </p>

        <form onSubmit={handleSubmit} className="space-y-4" data-readdy-form>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nome completo *
            </label>
            <input
              type="text"
              name="nome"
              required
              value={formData.nome}
              onChange={(e) => handleInputChange('nome', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
              placeholder="Seu nome completo"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              E-mail *
            </label>
            <input
              type="email"
              name="email"
              required
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
              placeholder="seu@email.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              WhatsApp *
            </label>
            <input
              type="tel"
              name="telefone"
              required
              value={formData.telefone}
              onChange={(e) => handleInputChange('telefone', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
              placeholder="(11) 99999-9999"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Empresa/Ateliê
            </label>
            <input
              type="text"
              name="empresa"
              value={formData.empresa}
              onChange={(e) => handleInputChange('empresa', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm"
              placeholder="Nome da sua empresa"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mensagem
            </label>
            <textarea
              name="mensagem"
              value={formData.mensagem}
              onChange={(e) => handleInputChange('mensagem', e.target.value)}
              rows={4}
              maxLength={500}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-sm resize-none"
              placeholder={formType === 'purchase' ? 'Conte-nos sobre seu negócio e interesse na versão completa...' : 'Descreva sua necessidade...'}
            />
            <div className="text-xs text-gray-500 mt-1">
              {formData.mensagem.length}/500 caracteres
            </div>
          </div>

          <input type="hidden" name="tipo_contato" value={getFormTitle()} />

          <div className="flex space-x-3 pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white py-3 px-6 rounded-lg font-semibold hover:shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Enviando...</span>
                </span>
              ) : (
                <>
                  <i className="ri-whatsapp-line w-4 h-4 flex items-center justify-center"></i>
                  <span>Enviar via WhatsApp</span>
                </>
              )}
            </button>
            
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
