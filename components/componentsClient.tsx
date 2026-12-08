"use client"

import * as React from "react"

import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"

//---------------------------------------DIALOGS---------------------------------------//
type DialogTemplateProps = React.ComponentProps<typeof DialogContent> & {
  title: string
  description?: string | React.ReactNode
  fields: React.ReactNode
  open: boolean
  dialogFooter?: React.ReactNode
  onOpenChange: (open: boolean) => void
}

export function DialogTemplate({
  title,
  description,
  fields,
  open,
  onOpenChange,
  dialogFooter,
  className,
  ...props
}: DialogTemplateProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={`z-100 sm:max-w-lg ${className ?? ""}`}
        {...props}
      >
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <div className="flex max-h-[60vh] w-full flex-col gap-4 overflow-y-auto pr-1">
          {fields}
        </div>
        {dialogFooter && <DialogFooter>{dialogFooter}</DialogFooter>}
      </DialogContent>
    </Dialog>
  )
}

export function AlertDialogTemplate({
  open,
  onOpenChange,
  title,
  description,
  onConfirm,
  cancelText = "Cancelar",
  confirmText = "Confirmar",
  cancelDisabled = false,
  confirmDisabled = false,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description: string | React.ReactNode
  onConfirm: () => void
  cancelText?: string
  confirmText?: string
  cancelDisabled?: boolean
  confirmDisabled?: boolean
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={cancelDisabled}>
            {cancelText}
          </AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} disabled={confirmDisabled}>
            {confirmText}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
