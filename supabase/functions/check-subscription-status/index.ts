import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    console.log('=== VERIFICAÇÃO DE STATUS DA ASSINATURA ===')
    
    const { email, customerId } = await req.json()
    
    if (!email && !customerId) {
      throw new Error('Email ou Customer ID é obrigatório')
    }

    console.log('Verificando assinatura para:', { email, customerId })

    const stripeSecretKey = Deno.env.get('STRIPE_SECRET_KEY')
    
    if (!stripeSecretKey) {
      throw new Error('Chave do Stripe não configurada')
    }

    let customer = null

    // Se temos customerId, buscar diretamente
    if (customerId) {
      try {
        const customerResponse = await fetch(`https://api.stripe.com/v1/customers/${customerId}`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${stripeSecretKey}`,
            'Content-Type': 'application/json',
          }
        })

        if (customerResponse.ok) {
          customer = await customerResponse.json()
          console.log('Cliente encontrado por ID:', customer.id)
        }
      } catch (error) {
        console.log('Erro ao buscar por ID, tentando por email...')
      }
    }

    // Se não encontrou por ID ou não tinha ID, buscar por email
    if (!customer && email) {
      const customersResponse = await fetch(`https://api.stripe.com/v1/customers?email=${encodeURIComponent(email)}&limit=1`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${stripeSecretKey}`,
          'Content-Type': 'application/json',
        }
      })

      if (!customersResponse.ok) {
        throw new Error(`Erro ao buscar cliente: ${customersResponse.status}`)
      }

      const customersData = await customersResponse.json()
      
      if (customersData.data && customersData.data.length > 0) {
        customer = customersData.data[0]
        console.log('Cliente encontrado por email:', customer.id)
      }
    }

    if (!customer) {
      console.log('Cliente não encontrado')
      return new Response(
        JSON.stringify({ 
          hasSubscription: false,
          message: 'Cliente não encontrado'
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      )
    }

    // Buscar assinaturas ativas do cliente
    const subscriptionsResponse = await fetch(`https://api.stripe.com/v1/subscriptions?customer=${customer.id}&status=active&limit=10`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${stripeSecretKey}`,
        'Content-Type': 'application/json',
      }
    })

    if (!subscriptionsResponse.ok) {
      throw new Error(`Erro ao buscar assinaturas: ${subscriptionsResponse.status}`)
    }

    const subscriptionsData = await subscriptionsResponse.json()
    
    console.log('Assinaturas encontradas:', subscriptionsData.data.length)

    // Verificar se há assinatura ativa para Custo Real Pro
    const activeSubscription = subscriptionsData.data.find(sub => 
      sub.status === 'active' && 
      sub.items.data.some(item => 
        item.price.metadata?.product_type === 'custo_real_pro' ||
        item.price.nickname?.includes('custo_real_pro') ||
        item.price.lookup_key?.includes('custo_real_pro')
      )
    )

    if (activeSubscription) {
      console.log('✅ Assinatura ativa encontrada:', activeSubscription.id)
      
      // Criar URL do portal do cliente
      let customerPortalUrl = null
      try {
        const portalResponse = await fetch('https://api.stripe.com/v1/billing_portal/sessions', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${stripeSecretKey}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: new URLSearchParams({
            customer: customer.id,
            return_url: `${new URL(req.url).origin}/custo-real-pro`
          })
        })
        
        if (portalResponse.ok) {
          const portalData = await portalResponse.json()
          customerPortalUrl = portalData.url
          console.log('Portal do cliente criado:', customerPortalUrl)
        }
      } catch (error) {
        console.error('Erro ao criar portal do cliente:', error)
      }

      return new Response(
        JSON.stringify({ 
          hasSubscription: true,
          unlimitedAccess: true,
          customerId: customer.id,
          customerEmail: customer.email,
          customerName: customer.name,
          subscriptionId: activeSubscription.id,
          subscriptionStatus: activeSubscription.status,
          currentPeriodEnd: new Date(activeSubscription.current_period_end * 1000).toISOString(),
          cancelAtPeriodEnd: activeSubscription.cancel_at_period_end,
          customerPortalUrl: customerPortalUrl,
          productType: 'custo_real_pro',
          message: 'Assinatura ativa encontrada'
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      )
    } else {
      console.log('❌ Nenhuma assinatura ativa encontrada')
      
      return new Response(
        JSON.stringify({ 
          hasSubscription: false,
          customerId: customer.id,
          customerEmail: customer.email,
          customerName: customer.name,
          message: 'Nenhuma assinatura ativa encontrada'
        }),
        {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 200,
        }
      )
    }

  } catch (error) {
    console.error('Erro ao verificar status da assinatura:', error)
    
    return new Response(
      JSON.stringify({ 
        hasSubscription: false,
        error: 'Erro interno do servidor',
        details: error.message,
        timestamp: new Date().toISOString()
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    )
  }
})