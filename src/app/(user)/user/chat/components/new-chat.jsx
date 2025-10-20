import { useEffect, useState } from 'react'
import { IconCheck, IconX } from '@tabler/icons-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { getAvatarColor } from '@/lib/utils'

export function NewChat({ users = [], onOpenChange, open, onNewChat }) {
  const [selectedUsers, setSelectedUsers] = useState([])
  const [propertyId, setPropertyId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSelectUser = (user) => {
    if (!selectedUsers.find((u) => u.id === user.id)) {
      setSelectedUsers([...selectedUsers, user])
    } else {
      handleRemoveUser(user.id)
    }
  }

  const handleRemoveUser = (userId) => {
    setSelectedUsers(selectedUsers.filter((user) => user.id !== userId))
  }

  useEffect(() => {
    if (!open) {
      setSelectedUsers([])
      setPropertyId('')
      setError('')
    }
  }, [open])

  const handleCreateChat = async () => {
    if (!selectedUsers.length || !propertyId) {
      setError('Select a user and enter property id')
      return
    }
    setLoading(true)
    setError('')
    try {
      await onNewChat(selectedUsers[0].id, propertyId)
      setSelectedUsers([])
      setPropertyId('')
      setError('')
    } catch (e) {
      setError('Failed to create chat')
    } finally {
      setLoading(false)
    }
  }
console.log("users",users)
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-[600px]'>
        <DialogHeader>
          <DialogTitle>New message</DialogTitle>
        </DialogHeader>
        <div className='flex flex-col gap-4'>
          <div className='flex flex-wrap items-center gap-2'>
            <span className='text-muted-foreground text-sm'>To:</span>
            {selectedUsers.map((user) => (
              <Badge key={user.id} variant='default'>
                {user.name}
                <button
                  className='ring-offset-background focus:ring-ring ml-1 rounded-full outline-hidden focus:ring-2 focus:ring-offset-2'
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleRemoveUser(user.id)
                    }
                  }}
                  onClick={() => handleRemoveUser(user.id)}
                >
                  <IconX className='text-muted-foreground hover:text-foreground h-3 w-3' />
                </button>
              </Badge>
            ))}
          </div>
          <Command className='rounded-lg border'>
            <CommandInput
              placeholder='Search people...'
              className='text-foreground'
            />
            <CommandList>
              <CommandEmpty>No people found.</CommandEmpty>
              <CommandGroup>
                {users.map((user) => {
                  const details = user.other_user_details || {};
                  return (
                    <CommandItem
                      key={details.user_id}
                      onSelect={() => handleSelectUser({
                        id: details.user_id,
                        name: details.name,
                        email: details.email,
                        avatar: details.avatar
                      })}
                      className='flex items-center justify-between gap-2'
                    >
                      <div className='flex items-center gap-2'>
                        <Avatar className='h-8 w-8'>
                          <AvatarImage src={details.avatar || undefined} alt={details.name || 'User'} />
                          <AvatarFallback
                            style={{
                              backgroundColor: getAvatarColor(details.email),
                              color: "#fff"
                            }}
                          >
                            {details.name ? details.name[0] : '?'}
                          </AvatarFallback>
                        </Avatar>
                        <div className='flex flex-col'>
                          <span className='text-sm font-medium'>
                            {details.name}
                          </span>
                          <span className='text-muted-foreground text-xs'>
                            {details.email}
                          </span>
                        </div>
                      </div>
                      {selectedUsers.find((u) => u.id === details.user_id) && (
                        <IconCheck className='h-4 w-4' />
                      )}
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            </CommandList>
          </Command>
          <input
            type='text'
            placeholder='Property ID'
            className='border rounded px-2 py-1'
            value={propertyId}
            onChange={e => setPropertyId(e.target.value)}
          />
          {error && <div className='text-red-500 text-sm'>{error}</div>}
          <Button
            variant={'default'}
            onClick={handleCreateChat}
            disabled={selectedUsers.length === 0 || !propertyId || loading}
          >
            {loading ? 'Creating...' : 'Chat'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}