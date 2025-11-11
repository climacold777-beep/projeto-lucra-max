import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'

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

    const { customerId, returnUrl } = await req.json()
    
    if (!customerId) {
      throw new Error('Customer ID é obrigatório')
    }

    console.log('Criando portal do cliente:', { customerId, returnUrl })

    // Criar sessão do portal do cliente
    const portalResponse = await fetch('https://api.stripe.com/v1/billing_portal/sessions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${stripeSecretKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        customer: customerId,
        return_url: returnUrl || `${new URL(req.url).origin}/custo-real-pro`
      })
    })

    if (!portalResponse.ok) {
      const errorText = await portalResponse.text()
      console.error('Erro ao criar portal:', errorText)
      throw new Error(`Erro ao criar portal: ${portalResponse.status}`)
    }

    const portalData = await portalResponse.json()
    
    console.log('Portal criado com sucesso:', portalData.url)

    return new Response(
      JSON.stringify({ 
        url: portalData.url,
        customerId: customerId,
        status: 'success'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    )

  } catch (error) {
    console.error('Erro ao criar portal do cliente:', error)
    return new Response(
      JSON.stringify({ 
        error: error.message,
        status: 'error'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    )
  }
})