"use client"

import Link from "next/link"
import { useState } from "react"
import { Card, CardContent, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

const DOC_TYPES = [
  { value: "bank_statement", label: "Bank Statement" },
  { value: "purchase_agreement", label: "Purchase Agreement" },
  { value: "sale_of_asset", label: "Sale of an Asset" },
  { value: "payslips", label: "Payslips" },
  { value: "other", label: "Others" },
]

export default function DocumentUploadPage() {
  const [docType, setDocType] = useState<string>("")
  const [file, setFile] = useState<File | null>(null)
  const isReady = Boolean(docType && file)

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    setFile(f ?? null)
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!isReady) return
    // TODO: connect to backend upload endpoint
    // const formData = new FormData()
    // formData.append('type', docType)
    // formData.append('file', file as File)
    // await fetch('/api/upload', { method: 'POST', body: formData })
    alert(`Submitted: ${docType}${file ? ` - ${file.name}` : ''}`)
  }

  return (
    <div className="container py-8">
      <div className="mb-4">
        <Link href="/my-account" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground">
          <span aria-hidden className="mr-1">‹</span>
          Back
        </Link>
      </div>

      <div className="space-y-4">
        <SectionCard title="Document Upload" description="Upload your verification documents">
          <form onSubmit={onSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label>Document Type</Label>
              <Select value={docType} onValueChange={setDocType}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select document type" />
                </SelectTrigger>
                <SelectContent>
                  {DOC_TYPES.map((d) => (
                    <SelectItem key={d.value} value={d.value}>
                      {d.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="file">File</Label>
              <Input id="file" type="file" accept="image/*,application/pdf" onChange={onFileChange} />
              {file && (
                <div className="text-sm text-muted-foreground">Selected: {file.name}</div>
              )}
            </div>

            <div className="pt-2">
              <Button type="submit" className="min-w-[160px]" disabled={!isReady}>
                Submit
              </Button>
            </div>
          </form>
        </SectionCard>
      </div>
    </div>
  )
}

function SectionCard({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <Card className="border-none bg-transparent shadow-none border-border/70">
      <div className="md:grid md:grid-cols-3 md:gap-8">
        <div className="py-6 md:pb-6 md:pr-0">
          <div className="space-y-1">
            <CardTitle className="text-xl">{title}</CardTitle>
            {description && <p className="text-sm text-muted-foreground">{description}</p>}
          </div>
        </div>
        <CardContent className="p-6 pt-2 md:col-span-2 md:pl-0">
          <div>{children}</div>
        </CardContent>
      </div>
    </Card>
  )
}
