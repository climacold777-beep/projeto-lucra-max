import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, stripe-signature',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    console.log('=== VERIFICAÇÃO DE PAGAMENTO CUSTO REAL PRO ===')
    
    // Verificar se é uma requisição POST com JSON
    if (req.method !== 'POST') {
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Método não permitido. Use POST.'
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 405,
        }
      )
    }

    let requestData
    try {
      requestData = await req.json()
    } catch (jsonError) {
      console.error('Erro ao fazer parse do JSON:', jsonError)
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'JSON inválido'
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      )
    }
    
    const { sessionId } = requestData
    
    if (!sessionId || typeof sessionId !== 'string') {
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Session ID é obrigatório e deve ser uma string válida'
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      )
    }

    console.log('Verificando sessão:', sessionId)

    const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY')
    
    if (!stripeSecretKey) {
      console.error('STRIPE_SECRET_KEY não configurada')
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Configuração do servidor incompleta'
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        }
      )
    }

    // Verificar status da sessão no Stripe com expansões
    let stripeResponse
    try {
      stripeResponse = await fetch(`https://api.stripe.com/v1/checkout/sessions/${sessionId}?expand[]=payment_intent&expand[]=subscription&expand[]=customer`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${stripeSecretKey}`,
          'Content-Type': 'application/json',
        }
      })
    } catch (fetchError) {
      console.error('Erro na requisição para Stripe:', fetchError)
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Erro de conectividade com Stripe'
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 503,
        }
      )
    }

    if (!stripeResponse.ok) {
      const errorText = await stripeResponse.text()
      console.error('Erro ao verificar sessão:', errorText)
      
      if (stripeResponse.status === 404) {
        return new Response(
          JSON.stringify({ 
            success: false,
            error: 'Sessão não encontrada'
          }),
          {
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 404,
          }
        )
      }
      
      return new Response(
        JSON.stringify({ 
          success: false,
          error: `Erro ao verificar sessão: ${stripeResponse.status}`
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400,
        }
      )
    }

    let session
    try {
      session = await stripeResponse.json()
    } catch (parseError) {
      console.error('Erro ao fazer parse da resposta do Stripe:', parseError)
      return new Response(
        JSON.stringify({ 
          success: false,
          error: 'Resposta inválida do Stripe'
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 500,
        }
      )
    }
    
    console.log('Dados da sessão:', {
      id: session.id,
      payment_status: session.payment_status,
      status: session.status,
      mode: session.mode,
      amount_total: session.amount_total,
      currency: session.currency,
      customer_id: session.customer?.id,
      customer_email: session.customer_details?.email,
      subscription_id: session.subscription?.id,
      subscription_status: session.subscription?.status
    })

    // Verificar se o pagamento foi concluído
    const isPaid = session.payment_status === 'paid' || 
                   (session.status === 'complete' && session.payment_status !== 'unpaid')

    if (isPaid) {
      console.log('✅ Pagamento confirmado para Custo Real Pro!')
      
      // Dados do cliente
      const customerData = {
        id: session.customer?.id || null,
        email: session.customer_details?.email || session.customer?.email || null,
        name: session.customer_details?.name || session.customer?.name || null,
        phone: session.customer_details?.phone || null,
        address: session.customer_details?.address || null
      }
      
      // Dados da assinatura
      const subscriptionData = {
        id: session.subscription?.id || null,
        status: session.subscription?.status || null,
        current_period_start: session.subscription?.current_period_start || null,
        current_period_end: session.subscription?.current_period_end || null,
        cancel_at_period_end: session.subscription?.cancel_at_period_end || false
      }
      
      console.log('Dados do cliente:', customerData)
      console.log('Dados da assinatura:', subscriptionData)
      
      // Criar URL do portal do cliente
      let customerPortalUrl = null
      if (customerData.id) {
        try {
          const portalResponse = await fetch('https://api.stripe.com/v1/billing_portal/sessions', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${stripeSecretKey}`,
              'Content-Type': 'application/x-www-form-urlencoded',
            },
            body: new URLSearchParams({
              customer: customerData.id,
              return_url: `${new URL(req.url).origin}/custo-real-pro`
            })
          })
          
          if (portalResponse.ok) {
            const portalData = await portalResponse.json()
            customerPortalUrl = portalData.url
            console.log('Portal do cliente criado:', customerPortalUrl)
          } else {
            console.warn('Não foi possível criar portal do cliente')
          }
        } catch (error) {
          console.error('Erro ao criar portal do cliente:', error)
        }
      }
      
      return new Response(
        JSON.stringify({ 
          success: true,
          paid: true,
          unlimitedAccess: true,
          sessionId: session.id,
          customerId: customerData.id,
          customerEmail: customerData.email,
          customerName: customerData.name,
          subscriptionId: subscriptionData.id,
          subscriptionStatus: subscriptionData.status,
          amount: session.amount_total,
          currency: session.currency,
          paymentMethod: session.payment_method_types || [],
          createdAt: new Date(session.created * 1000).toISOString(),
          currentPeriodEnd: subscriptionData.current_period_end ? new Date(subscriptionData.current_period_end * 1000).toISOString() : null,
          customerPortalUrl: customerPortalUrl,
          productType: 'custo_real_pro',
          message: 'Pagamento confirmado! Acesso ilimitado ativado para Custo Real Pro.'
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      )
    } else {
      console.log('❌ Pagamento ainda não confirmado')
      
      return new Response(
        JSON.stringify({ 
          success: false,
          paid: false,
          unlimitedAccess: false,
          sessionId: session.id,
          payment_status: session.payment_status,
          status: session.status,
          message: 'Pagamento ainda não confirmado. Aguarde alguns minutos e tente novamente.'
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      )
    }

  } catch (error) {
    console.error('Erro inesperado ao verificar pagamento:', error)
    
    return new Response(
      JSON.stringify({ 
        success: false,
        error: 'Erro interno do servidor',
        details: error.message || 'Erro desconhecido',
        timestamp: new Date().toISOString()
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200, // Retornar 200 mesmo com erro para evitar reenvios
      }
    )
  }
})