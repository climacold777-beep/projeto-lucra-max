import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import Stripe from 'https://esm.sh/stripe@14.21.0'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY')
    if (!stripeSecretKey) {
      throw new Error('STRIPE_SECRET_KEY não configurada')
    }

    const stripe = new Stripe(stripeSecretKey, {
      apiVersion: '2023-10-16',
    })

    const requestBody = await req.json()
    const { mode, successUrl, cancelUrl, productType } = requestBody
    
    console.log('Dados recebidos:', { mode, productType, successUrl, cancelUrl })

    // Configurar URLs baseadas no produto
    let finalSuccessUrl = successUrl
    let finalCancelUrl = cancelUrl
    
    if (productType === 'custo_real_pro') {
      const origin = new URL(successUrl).origin
      finalSuccessUrl = `${origin}/custo-real-pro?session_id={CHECKOUT_SESSION_ID}&success=true`
      finalCancelUrl = `${origin}/custo-real-pro?canceled=true`
    }

    console.log('URLs finais:', { finalSuccessUrl, finalCancelUrl })

    // Configuração do produto Custo Real Pro
    const priceId = 'price_1SMZpQCXp9yhHuCbE6RyiwJY'
    const productId = 'prod_TJCDBSPSVCI8UR'
    
    console.log('Usando produto Custo Real Pro:', { priceId, productId })

    // Dados para o checkout - CORRIGIDO
    const checkoutData = {
      mode: 'subscription' as const,
      success_url: finalSuccessUrl,
      cancel_url: finalCancelUrl,
      locale: 'pt-BR' as const,
      allow_promotion_codes: true,
      billing_address_collection: 'required' as const,
      payment_method_types: ['card'],
      line_items: [{
        price: priceId,
        quantity: 1
      }],
      metadata: {
        product_type: 'custo_real_pro',
        product_id: productId,
        price_id: priceId,
        version: 'monthly_subscription',
        created_at: new Date().toISOString()
      },
      subscription_data: {
        metadata: {
          product_type: 'custo_real_pro',
          product_id: productId,
          price_id: priceId,
          access_type: 'unlimited'
        }
      }
    }

    console.log('Criando sessão de checkout...')

    const session = await stripe.checkout.sessions.create(checkoutData)

    console.log('Sessão criada com sucesso:', {
      sessionId: session.id,
      url: session.url,
      mode: session.mode,
      customer: session.customer,
      subscription: session.subscription
    })

    return new Response(
      JSON.stringify({ 
        url: session.url,
        sessionId: session.id,
        mode: session.mode,
        status: 'success',
        customerId: session.customer,
        subscriptionId: session.subscription,
        productId: productId,
        priceId: priceId,
        productType: 'custo_real_pro'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )

  } catch (error) {
    console.error('Erro ao criar sessão de checkout:', error)
    return new Response(
      JSON.stringify({ 
        error: error.message,
        status: 'error',
        details: 'Falha ao criar sessão de pagamento'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    )
  }
})