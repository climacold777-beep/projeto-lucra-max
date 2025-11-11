
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Função para fazer chamadas para Edge Functions
export const callEdgeFunction = async (functionName: string, data: any) => {
  try {
    const response = await fetch(`${supabaseUrl}/functions/v1/${functionName}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${supabaseAnonKey}`,
      },
      body: JSON.stringify(data)
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`Erro na função ${functionName}:`, errorText)
      throw new Error(`Erro HTTP ${response.status}: ${errorText}`)
    }

    return await response.json()
  } catch (error) {
    console.error(`Erro ao chamar função ${functionName}:`, error)
    throw error
  }
}
