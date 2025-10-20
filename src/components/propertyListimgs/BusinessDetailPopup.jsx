import React from 'react'
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useUserStore } from '@/store/useUserStore';
import BusinessDetailsForm from '../userDashbord/BusignessDetailForm';

const BusinessDetailPopup = () => {
    const {
        postingType, 
        postingstep, 
        setPostingType, 
        setpostingStep, 
        businessDetailPopupstate, 
        setBusinessDetailPopupState
    } = useUserStore();
  return (
    <Dialog open={businessDetailPopupstate} onOpenChange={(val)=>{setBusinessDetailPopupState(val)}} >
        {/* <DialogTrigger asChild>
          <Button variant="outline">Open Dialog</Button>
        </DialogTrigger> */}
        <DialogContent className="sm:max-w-[850px] max-h-[85vh] ">
          {/* <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogDescription>
              Make changes to your profile here. Click save when you&apos;re
              done.
            </DialogDescription>
          </DialogHeader> */}
          <div className='w-full max-h-[80vh] overflow-y-scroll px-2'>
          <BusinessDetailsForm/>
          </div>
          {/* <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit">Save changes</Button>
          </DialogFooter> */}
        </DialogContent>
    </Dialog>
  )
}

export default BusinessDetailPopup