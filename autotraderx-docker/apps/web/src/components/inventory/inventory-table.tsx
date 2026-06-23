'use client';
import Link from 'next/link';
import Image from 'next/image';
import { Edit, MoreHorizontal, Trash2 } from 'lucide-react';
import { Dropdown, DropdownItem, DropdownSeparator } from '@/components/ui/dropdown';
import { StatusBadge } from '@/components/ui/badge';
import { formatAED, formatMileage, formatRelative } from '@/lib/format';
import { EmptyState } from '@/components/ui/empty-state';
import { Car as CarIcon } from 'lucide-react';
import type { Vehicle } from '@/types';

export function InventoryTable({
  rows,
  onDelete,
}: {
  rows: Vehicle[];
  onDelete?: (id: string) => void;
}) {
  if (!rows.length) {
    return (
      <EmptyState
        icon={<CarIcon className="h-5 w-5" />}
        title="No vehicles yet"
        description="Add your first vehicle using the AI scanner to get listed in seconds."
      />
    );
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-surface-2 text-xs uppercase tracking-wider text-muted">
            <tr>
              <Th>Vehicle</Th>
              <Th>Status</Th>
              <Th className="text-right">Price</Th>
              <Th className="text-right">Mileage</Th>
              <Th>Listed</Th>
              <Th />
            </tr>
          </thead>
          <tbody>
            {rows.map(v => (
              <tr key={v.id} className="border-t border-border hover:bg-white/[0.02]">
                <Td>
                  <Link href={`/marketplace/${v.id}`} className="flex items-center gap-3 group">
                    <div className="h-12 w-16 rounded-md bg-surface-3 overflow-hidden relative shrink-0">
                      {v.primary_image_url && (
                        <Image src={v.primary_image_url} alt="" fill sizes="64px" className="object-cover" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="font-medium truncate group-hover:text-brand-300">
                        {v.year} {v.make} {v.model}
                      </div>
                      <div className="text-xs text-muted truncate">{v.trim || v.body_type}</div>
                    </div>
                  </Link>
                </Td>
                <Td><StatusBadge status={v.status} /></Td>
                <Td className="text-right font-medium">{formatAED(v.price_aed)}</Td>
                <Td className="text-right text-muted">{formatMileage(v.mileage_km)}</Td>
                <Td className="text-muted">{formatRelative(v.listed_at)}</Td>
                <Td className="text-right">
                  <Dropdown
                    trigger={
                      <button className="p-1.5 rounded-md hover:bg-white/5">
                        <MoreHorizontal className="h-4 w-4" />
                      </button>
                    }
                  >
                    <DropdownItem icon={<Edit className="h-3.5 w-3.5" />}>Edit</DropdownItem>
                    <DropdownItem>Mark reserved</DropdownItem>
                    <DropdownItem>Mark sold</DropdownItem>
                    <DropdownSeparator />
                    <DropdownItem
                      danger
                      icon={<Trash2 className="h-3.5 w-3.5" />}
                      onClick={() => onDelete?.(v.id)}
                    >
                      Delete
                    </DropdownItem>
                  </Dropdown>
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Th({ className, children }: { className?: string; children?: React.ReactNode }) {
  return <th className={`px-4 py-2.5 text-left font-medium ${className || ''}`}>{children}</th>;
}
function Td({ className, children }: { className?: string; children?: React.ReactNode }) {
  return <td className={`px-4 py-3 ${className || ''}`}>{children}</td>;
}
