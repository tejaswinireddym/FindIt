
import { useEffect } from 'react'
import { supabase } from './supabase'

function ClaimNotifications({ userId }) {
  useEffect(() => {
    if (!userId) return

    const channel = supabase
      .channel(`claim-notifications-${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'claims',
          filter: `claimant_id=eq.${userId}`
        },
        async (payload) => {
          console.log('Claim update received:', payload)

          const newStatus = payload.new?.status

          if (!['approved', 'rejected'].includes(newStatus)) {
            return
          }

          const { data: report, error } = await supabase
            .from('found_reports')
            .select('item_name, collection_location')
            .eq('id', payload.new.found_report_id)
            .maybeSingle()

          if (error) {
            console.error('Could not fetch found report:', error)
          }

          const itemName = report?.item_name || 'your claimed item'

          if (newStatus === 'approved') {
            const location =
              report?.collection_location ||
              'Please contact the campus administrator.'

            window.alert(
              `Claim Approved!\n\nYour claim for ${itemName} has been approved.\n\nCollection Location: ${location}`
            )
          }

          if (newStatus === 'rejected') {
            window.alert(
              `Claim Rejected\n\nYour claim for ${itemName} was rejected.\n\nPlease contact the campus administrator for more information.`
            )
          }
        }
      )
      .subscribe((status) => {
        console.log('Claim notification subscription:', status)
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }, [userId])

  return null
}

export default ClaimNotifications
