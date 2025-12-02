'use client'

import { useState } from 'react'
import { Client } from '@/types/client'
import { MoreHorizontal, Pencil, Trash, Mail, MapPin } from 'lucide-react'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import ClientForm from './ClientForm'
import { deleteClientAction } from '@/actions/clients'
import { Card } from '@/components/ui/card'
import { cn } from '@/utils/cn'

export default function ClientList({ clients }: { clients: Client[] }) {
    const [editingClient, setEditingClient] = useState<Client | null>(null)
    const [isFormOpen, setIsFormOpen] = useState(false)

    const handleEdit = (client: Client) => {
        setEditingClient(client)
        setIsFormOpen(true)
    }

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this client?')) {
            await deleteClientAction(id)
        }
    }

    if (clients.length === 0) {
        return (
            <>
                <div className="glass-card rounded-xl p-12 text-center animate-fade-in">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
                        <Mail className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">No clients yet</h3>
                    <p className="text-sm text-muted-foreground">
                        Add your first client to get started with invoicing
                    </p>
                </div>
                <ClientForm
                    client={editingClient || undefined}
                    open={isFormOpen}
                    onOpenChange={(open) => {
                        setIsFormOpen(open)
                        if (!open) setEditingClient(null)
                    }}
                />
            </>
        )
    }

    return (
        <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
                {clients.map((client, index) => (
                    <Card
                        key={client.id}
                        variant="glass"
                        className={cn(
                            "group relative overflow-hidden",
                            "animate-slide-up"
                        )}
                        style={{ animationDelay: `${index * 50}ms` }}
                    >
                        {/* Gradient Border Accent */}
                        <div className="absolute top-0 left-0 right-0 h-1 gradient-primary" />

                        <div className="p-6">
                            {/* Client Avatar & Name */}
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center gap-3">
                                    <div className="relative">
                                        <div className="absolute -inset-1 gradient-primary rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur" />
                                        <div className="relative h-12 w-12 rounded-full gradient-primary flex items-center justify-center text-white font-bold text-lg shadow-md">
                                            {client.name.charAt(0).toUpperCase()}
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg text-foreground group-hover:gradient-text-primary transition-all duration-200">
                                            {client.name}
                                        </h3>
                                    </div>
                                </div>

                                {/* Actions Dropdown */}
                                <DropdownMenu.Root>
                                    <DropdownMenu.Trigger asChild>
                                        <button className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-lg hover:bg-accent">
                                            <MoreHorizontal className="h-5 w-5" />
                                        </button>
                                    </DropdownMenu.Trigger>
                                    <DropdownMenu.Portal>
                                        <DropdownMenu.Content
                                            className="min-w-[160px] rounded-xl border border-border glass-card p-1 shadow-premium animate-scale-in z-50"
                                            sideOffset={5}
                                        >
                                            <DropdownMenu.Item
                                                className="group flex w-full cursor-pointer items-center rounded-lg px-3 py-2 text-sm text-foreground outline-none hover:bg-accent transition-colors"
                                                onSelect={() => handleEdit(client)}
                                            >
                                                <Pencil className="mr-2 h-4 w-4" />
                                                Edit
                                            </DropdownMenu.Item>
                                            <DropdownMenu.Item
                                                className="group flex w-full cursor-pointer items-center rounded-lg px-3 py-2 text-sm text-destructive outline-none hover:bg-destructive/10 transition-colors"
                                                onSelect={() => handleDelete(client.id)}
                                            >
                                                <Trash className="mr-2 h-4 w-4" />
                                                Delete
                                            </DropdownMenu.Item>
                                        </DropdownMenu.Content>
                                    </DropdownMenu.Portal>
                                </DropdownMenu.Root>
                            </div>

                            {/* Client Details */}
                            <div className="space-y-3">
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <Mail className="h-4 w-4 flex-shrink-0" />
                                    <span className="truncate">{client.email}</span>
                                </div>
                                <div className="flex items-start gap-2 text-sm text-muted-foreground">
                                    <MapPin className="h-4 w-4 flex-shrink-0 mt-0.5" />
                                    <span className="line-clamp-2">{client.address}</span>
                                </div>
                            </div>
                        </div>
                    </Card>
                ))}
            </div>

            <ClientForm
                client={editingClient || undefined}
                open={isFormOpen}
                onOpenChange={(open) => {
                    setIsFormOpen(open)
                    if (!open) setEditingClient(null)
                }}
            />
        </>
    )
}
