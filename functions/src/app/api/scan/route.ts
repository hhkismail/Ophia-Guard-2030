// src/app/api/scan/route.ts
import { NextRequest, NextResponse } from 'next/server'
import { supabase, Transaction } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { user_id, amount, recipient_name, recipient_account, category, user_note } = body

    // Validate required fields
    if (!user_id || !amount || !recipient_name || !recipient_account || !category) {
      return NextResponse.json(
        { error: 'Missing required transaction fields' },
        { status: 400 }
      )
    }

    // STEP 1: Check recipient against the Scam Blacklist
    const { data: blacklistMatch } = await supabase
      .from('scam_blacklist')
      .select('*')
      .eq('account_number', recipient_account)
      .single()

    // STEP 2: Build context object to pass to the AI (Isma's Genkit flow)
    const transactionContext = {
      user_id,
      amount,
      recipient_name,
      recipient_account,
      category,
      user_note,
      is_blacklisted: !!blacklistMatch,
      blacklist_reason: blacklistMatch?.reason || null,
      recipient_flag_count: blacklistMatch?.flag_count || 0,
      recipient_account_age_days: blacklistMatch?.account_age_days || null,
    }

    // STEP 3: Call Isma's Genkit AI agent
    // This calls the AI endpoint — Isma will provide the URL
    // For now we set a sensible default so the app works even before AI is ready
    let aiResult = {
      risk_score: blacklistMatch ? 90 : 10,
      action: blacklistMatch ? 'challenge' : 'pass',
      challenge_question: blacklistMatch
        ? `This recipient is flagged for: "${blacklistMatch.reason}". Are you sure you want to proceed?`
        : null,
    }

    try {
      const genkit_url = process.env.GENKIT_API_URL || null
      if (genkit_url) {
        const aiResponse = await fetch(genkit_url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(transactionContext),
        })
        if (aiResponse.ok) {
          aiResult = await aiResponse.json()
        }
      }
    } catch (aiError) {
      // AI not ready yet — fallback to blacklist-based scoring above
      console.warn('AI agent not available, using fallback scoring:', aiError)
    }

    // STEP 4: Save the full transaction + AI decision to Supabase
    const transactionRecord: Transaction = {
      user_id,
      amount,
      recipient_name,
      recipient_account,
      category,
      user_note,
      risk_score: aiResult.risk_score,
      action_taken: aiResult.action,
      challenge_question: aiResult.challenge_question,
      user_confirmed: null, // updated later when user responds to challenge
    }

    const { data: savedTransaction, error: saveError } = await supabase
      .from('transaction_history')
      .insert(transactionRecord)
      .select()
      .single()

    if (saveError) {
      console.error('Supabase insert error:', saveError)
      return NextResponse.json({ error: 'Failed to save transaction' }, { status: 500 })
    }

    // STEP 5: Return result to Anna's frontend
    return NextResponse.json({
      transaction_id: savedTransaction.id,
      risk_score: aiResult.risk_score,
      action: aiResult.action,         // 'pass' or 'challenge'
      challenge_question: aiResult.challenge_question,
      is_blacklisted: !!blacklistMatch,
    })

  } catch (error) {
    console.error('Scan API error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// PATCH endpoint: called when user responds to the challenge (confirm or deny)
export async function PATCH(request: NextRequest) {
  try {
    const { transaction_id, user_confirmed } = await request.json()

    if (!transaction_id || user_confirmed === undefined) {
      return NextResponse.json({ error: 'Missing transaction_id or user_confirmed' }, { status: 400 })
    }

    const { error } = await supabase
      .from('transaction_history')
      .update({ user_confirmed })
      .eq('id', transaction_id)

    if (error) {
      return NextResponse.json({ error: 'Failed to update transaction' }, { status: 500 })
    }

    return NextResponse.json({
      success: true,
      message: user_confirmed ? 'Transaction confirmed by user' : 'Transaction cancelled by user',
    })

  } catch (error) {
    console.error('PATCH error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}