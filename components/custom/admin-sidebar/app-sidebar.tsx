import * as React from "react"
import { SearchForm } from "./search-form"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
// This is sample data.
const data = {
  navMain: [
    {
      title: "NiQ Cleaning Solutions",
      url:"#",
      items: [
        {
          title: "Admin Dashboard",
          url: "/admin-dashboard",
        },
        {
          title: "Reports",
          url: "/reports",
        },
      ],
    },
    {
      title: "Manage Products",
      url:"#",
      items: [
        {
          title: "Display Products",
          url: "#",
        },
        {
          title: "Add New Product",
          url: "#",
          isActive: true,
        },
        {
          title: "Manage Stocks",
          url: "#",
        },
        {
          title: "Display Stock",
          url: "#",
        },
      ],
    },
    {
      title: "Manage Orders",
      url:"#",
      items: [
        {
          title: "Invoice",
          url: "#",
        },
        {
          title: "Refunds / Returns",
          url: "#",
        },
      ],
    },
    {
      title: "Audit Trail",
      url:"#",
      items: [
        {
          title: "Display Audit Trail",
          url: "#",
        },
      ],
    },
    {
      title: "Account",
      url:"#",
      items: [
        {
          title: "Settings",
          url: "#",
        },
        {
          title: "Logout",
          url: "#",
        },
      ],
    },

  ],
}
export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar {...props}>
      <SidebarHeader>
        <SearchForm />
      </SidebarHeader>
      <SidebarContent>
        {/* We create a SidebarGroup for each parent. */}
        {data.navMain.map((item) => (
          <SidebarGroup key={item.title}>
            <SidebarGroupLabel>{item.title}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {item.items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton isActive={item.isActive}>
                      <a href={item.url}>{item.title}</a>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}