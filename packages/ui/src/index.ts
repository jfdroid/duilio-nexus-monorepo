/**
 * @nexus/ui
 * 
 * Shared UI components for the Nexus monorepo
 * Built with Shadcn/UI patterns and Radix UI primitives
 */

// Components
export { Button, buttonVariants, type ButtonProps } from './components/button';
export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardDescription,
  CardContent,
} from './components/card';
export { Input, type InputProps } from './components/input';
export { Label, type LabelProps } from './components/label';
export { Badge, badgeVariants, type BadgeProps } from './components/badge';

// Utilities
export { cn } from './lib/utils';
