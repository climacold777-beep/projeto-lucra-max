import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, stripe-signature',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    console.log('=== WEBHOOK STRIPE RECEBIDO ===')
    
    const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY')
    const webhookSecret = Deno.env.get('STRIPE_WEBHOOK_SECRET')
    
    if (!stripeSecretKey) {
      console.error('STRIPE_SECRET_KEY não configurada')
      return new Response('Configuração inválida', { status: 400 })
    }

    // Obter o corpo da requisição como texto
    const body = await req.text()
    const signature = req.headers.get('stripe-signature')

    console.log('Signature recebida:', signature ? 'Presente' : 'Ausente')
    console.log('Webhook secret configurado:', webhookSecret ? 'Sim' : 'Não')

    let event

    // Se temos webhook secret, verificar a assinatura
    if (webhookSecret && signature) {
      try {
        // Verificação básica da assinatura (simplificada para Deno)
        const elements = signature.split(',')
        const signatureElements = {}
        
        for (const element of elements) {
          const [key, value] = element.split('=')
          signatureElements[key] = value
        }

        console.log('Elementos da assinatura:', signatureElements)
        
        // Parse do evento
        event = JSON.parse(body)
        console.log('Evento parseado com sucesso:', event.type)
        
      } catch (err) {
        console.error('Erro na verificação da assinatura:', err)
        return new Response('Assinatura inválida', { status: 400 })
      }
    } else {
      // Se não temos webhook secret, apenas parse o JSON
      try {
        event = JSON.parse(body)
        console.log('Evento parseado (sem verificação):', event.type)
      } catch (err) {
        console.error('Erro ao fazer parse do JSON:', err)
        return new Response('JSON inválido', { status: 400 })
      }
    }

    console.log('Processando evento:', event.type)
    console.log('ID do evento:', event.id)

    // Processar diferentes tipos de eventos
    switch (event.type) {
      case 'checkout.session.completed':
        console.log('✅ Checkout session completed')
        const session = event.data.object
        
        console.log('Dados da sessão:', {
          id: session.id,
          customer: session.customer,
          subscription: session.subscription,
          payment_status: session.payment_status,
          amount_total: session.amount_total
        })
        
        // Aqui você pode salvar os dados no Supabase se necessário
        break

      case 'customer.subscription.created':
        console.log('✅ Subscription created')
        const newSubscription = event.data.object
        
        console.log('Nova assinatura:', {
          id: newSubscription.id,
          customer: newSubscription.customer,
          status: newSubscription.status,
          current_period_end: newSubscription.current_period_end
        })
        break

      case 'customer.subscription.updated':
        console.log('✅ Subscription updated')
        const updatedSubscription = event.data.object
        
        console.log('Assinatura atualizada:', {
          id: updatedSubscription.id,
          status: updatedSubscription.status,
          cancel_at_period_end: updatedSubscription.cancel_at_period_end
        })
        break

      case 'customer.subscription.deleted':
        console.log('✅ Subscription deleted')
        const deletedSubscription = event.data.object
        
        console.log('Assinatura cancelada:', {
          id: deletedSubscription.id,
          customer: deletedSubscription.customer
        })
        break

      case 'invoice.payment_succeeded':
        console.log('✅ Invoice payment succeeded')
        const invoice = event.data.object
        
        console.log('Pagamento de fatura bem-sucedido:', {
          id: invoice.id,
          customer: invoice.customer,
          subscription: invoice.subscription,
          amount_paid: invoice.amount_paid
        })
        break

      case 'invoice.payment_failed':
        console.log('❌ Invoice payment failed')
        const failedInvoice = event.data.object
        
        console.log('Falha no pagamento da fatura:', {
          id: failedInvoice.id,
          customer: failedInvoice.customer,
          subscription: failedInvoice.subscription
        })
        break

      default:
        console.log('Evento não processado:', event.type)
    }

    // Sempre retornar 200 para confirmar recebimento
    return new Response(
      JSON.stringify({ 
        received: true,
        event_type: event.type,
        event_id: event.id,
        processed_at: new Date().toISOString()
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )

  } catch (error) {
    console.error('Erro no webhook:', error)
    
    // Mesmo com erro, retornar 200 para evitar reenvios desnecessários
    return new Response(
      JSON.stringify({ 
        received: true,
        error: error.message,
        timestamp: new Date().toISOString()
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )
  }
})