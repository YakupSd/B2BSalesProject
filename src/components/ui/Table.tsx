import { ReactNode } from 'react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface TableProps {
  headers: string[];
  children: ReactNode;
  className?: string;
}

const Table = ({ headers, children, className }: TableProps) => {
  return (
    <div className={cn('w-full overflow-auto rounded-card border border-slate-200', className)}>
      <table className="w-full caption-bottom text-sm">
        <thead className="bg-slate-50/50 border-b border-slate-200">
          <tr className="transition-colors hover:bg-slate-100/50">
            {headers.map((header, i) => (
              <th
                key={i}
                className="h-12 px-4 text-left align-middle font-medium text-slate-500 uppercase tracking-wider text-xs"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="[&_tr:last-child]:border-0">
          {children}
        </tbody>
      </table>
    </div>
  );
};

const TableRow = ({ children, className, onClick, ...props }: { children: ReactNode; className?: string; onClick?: () => void; [key: string]: any }) => (
  <tr
    onClick={onClick}
    className={cn(
      'border-b border-slate-100 transition-colors hover:bg-slate-50/50 data-[state=selected]:bg-slate-100',
      onClick && 'cursor-pointer',
      className
    )}
    {...props}
  >
    {children}
  </tr>
);

const TableCell = ({ children, className, ...props }: { children: ReactNode; className?: string; [key: string]: any }) => (
  <td className={cn('p-4 align-middle', className)} {...props}>
    {children}
  </td>
);

export { Table, TableRow, TableCell };
