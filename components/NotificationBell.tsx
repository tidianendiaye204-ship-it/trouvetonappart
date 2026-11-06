'use client'

import { useState, useEffect, useRef } from 'react'
import { Bell, Check, X, ExternalLink } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Notification } from '@/types'
import Link from 'next/link'

export default function NotificationBell({ userId }: { userId?: string }) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [unreadCount, setUnreadCount] = useState(0)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const supabase = createClient()

  useEffect(() => {
    if (!userId) return

    const fetchNotifications = async () => {
      const { data } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(10)

      if (data) {
        setNotifications(data as Notification[])
        setUnreadCount(data.filter(n => !n.lu).length)
      }
    }

    fetchNotifications()

    // Subscribe to new notifications
    const channel = supabase
      .channel('public:notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'notifications',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          setNotifications(prev => [payload.new as Notification, ...prev].slice(0, 10))
          setUnreadCount(prev => prev + 1)
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [userId])

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const markAsRead = async (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, lu: true } : n))
    setUnreadCount(prev => Math.max(0, prev - 1))
    await supabase.from('notifications').update({ lu: true }).eq('id', id)
  }

  const markAllAsRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, lu: true })))
    setUnreadCount(0)
    await supabase.from('notifications').update({ lu: true }).eq('user_id', userId).eq('lu', false)
  }

  if (!userId) return null

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-ardoise-gris hover:text-quasi-noir transition-colors rounded-full hover:bg-sable-fond focus:outline-none"
      >
        <Bell className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white animate-pulse"></span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-ardoise-gris/10 overflow-hidden z-50 animate-in fade-in slide-in-from-top-4 duration-200">
          <div className="flex items-center justify-between p-4 border-b border-ardoise-gris/10 bg-sable-fond/30">
            <h3 className="font-bold text-quasi-noir">Notifications</h3>
            {unreadCount > 0 && (
              <button 
                onClick={markAllAsRead}
                className="text-xs font-bold text-indigo-principal hover:underline flex items-center gap-1"
              >
                <Check className="w-3 h-3" /> Tout marquer lu
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-ardoise-gris">
                <Bell className="w-8 h-8 mx-auto mb-3 opacity-20" />
                <p className="text-sm">Aucune notification pour le moment.</p>
              </div>
            ) : (
              <div className="divide-y divide-ardoise-gris/10">
                {notifications.map(notif => (
                  <div 
                    key={notif.id} 
                    className={`p-4 transition-colors hover:bg-sable-fond/50 cursor-pointer ${!notif.lu ? 'bg-indigo-principal/5' : ''}`}
                    onClick={() => { if (!notif.lu) markAsRead(notif.id) }}
                  >
                    <div className="flex gap-3">
                      <div className="shrink-0 mt-0.5">
                        {!notif.lu ? (
                          <div className="w-2 h-2 rounded-full bg-indigo-principal mt-1.5"></div>
                        ) : (
                          <div className="w-2 h-2 rounded-full bg-transparent mt-1.5"></div>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="font-bold text-sm text-quasi-noir mb-0.5">{notif.titre}</p>
                        <p className="text-sm text-ardoise-gris mb-2 leading-tight">{notif.message}</p>
                        <div className="flex items-center justify-between mt-2">
                          <p className="text-[10px] font-bold text-ardoise-gris/50 uppercase tracking-wider">
                            {new Date(notif.created_at).toLocaleDateString('fr-FR', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' })}
                          </p>
                          {notif.lien && (
                            <Link 
                              href={notif.lien}
                              onClick={() => setIsOpen(false)}
                              className="text-xs font-bold text-indigo-principal hover:underline flex items-center gap-1"
                            >
                              Voir <ExternalLink className="w-3 h-3" />
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
