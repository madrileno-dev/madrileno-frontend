# Shared components

Look here before you write markup, then open the component's file for its props.

Generated from the comment at the top of each file in `src/components/`. After a
change there, run `pnpm run list-components`.

- `@/components/empty-state`: A list or page that loaded and has nothing to show. When loading failed use ErrorState. Exports `EmptyState`.
- `@/components/error-state`: Data that could not be loaded. When older data is still on screen use StaleNotice. A retry moves the focus to the closest element around it with `tabIndex={-1}`: the page's main, unless a section has its own. Exports `ErrorState`.
- `@/components/loading-state`: Data that is loading for the first time. Exports `LoadingState`.
- `@/components/page-header`: The title of every page, with an optional description and one action or status. Exports `PageHeader`.
- `@/components/stale-notice`: A failed refresh while older data stays on screen. Exports `StaleNotice`.
- `@/components/text-link`: A link to another page of the app. For an action use Button with the link variant. Exports `TextLink`.
- `@/components/theme-toggle`: The light, dark and system switch. Already in the header. Exports `ThemeToggle`.
- `@/components/ui/alert-dialog`: Asks for confirmation before an action that is hard to undo. AlertDialogAction does not close the dialog: control `open` and close it in the handler. Exports `AlertDialog`, `AlertDialogAction`, `AlertDialogCancel`, `AlertDialogContent`, `AlertDialogDescription`, `AlertDialogFooter`, `AlertDialogHeader`, `AlertDialogMedia`, `AlertDialogOverlay`, `AlertDialogPortal`, `AlertDialogTitle`, `AlertDialogTrigger`.
- `@/components/ui/badge`: A short status or category. Not clickable; use Button for actions. Exports `Badge`, `badgeVariants`.
- `@/components/ui/button`: Starts an action. To open a page use TextLink, or a Link styled with buttonVariants. Exports `Button`, `buttonVariants`.
- `@/components/ui/card`: One item of a collection, or one topic on a page. Not a wrapper for a whole page. Exports `Card`, `CardHeader`, `CardFooter`, `CardTitle`, `CardAction`, `CardDescription`, `CardContent`.
- `@/components/ui/dropdown-menu`: A few actions behind one button. For one or two actions show Buttons. Exports `DropdownMenu`, `DropdownMenuPortal`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuGroup`, `DropdownMenuLabel`, `DropdownMenuItem`, `DropdownMenuCheckboxItem`, `DropdownMenuRadioGroup`, `DropdownMenuRadioItem`, `DropdownMenuSeparator`, `DropdownMenuShortcut`, `DropdownMenuSub`, `DropdownMenuSubTrigger`, `DropdownMenuSubContent`.
- `@/components/ui/field`: Label, control and error of one form input. Every input in a form goes in a Field. FieldError also works alone, for an error of the whole form. Exports `Field`, `FieldLabel`, `FieldDescription`, `FieldError`, `FieldGroup`, `FieldLegend`, `FieldSeparator`, `FieldSet`, `FieldContent`, `FieldTitle`.
- `@/components/ui/input`: A text control. In a form put it inside Field, which gives it a label and an error. Exports `Input`.
- `@/components/ui/label`: The text of a control outside a form, such as a filter. In a form use FieldLabel. Exports `Label`.
- `@/components/ui/separator`: A line between groups of content. For space alone use gap classes. Exports `Separator`.
- `@/components/ui/sonner`: The result of an action: call `toast` from sonner. When data failed to load use ErrorState. Toaster is already mounted in App. Exports `Toaster`.
- `@/components/usage-data-toggle`: Shows and changes the consent to usage data. Already in the footer. Exports `UsageDataToggle`.
