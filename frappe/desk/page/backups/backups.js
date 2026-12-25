frappe.pages["backups"].on_page_load = function (wrapper) {
	var page = frappe.ui.make_app_page({
		parent: wrapper,
		title: __("Download Backups"),
		single_column: true,
	});
	page.add_inner_button(__("Create Database Backup"), function() {
		frappe.confirm(
			__("Do you want to create a new Database Backup now?"),
			() => {
				frappe.show_alert({
					message: __("Creating database backup... This may take a while."),
					indicator: "blue"
				});

				frappe.call({
					method: "kensingtonbn.www.api.api.create_database_backup",
					callback: function(r) {
						if (r.message && r.message.status === "success") {
							frappe.show_alert({
								message: __("Database backup created successfully!"),
								indicator: "green"
							});
							setTimeout(() => location.reload(), 1500);
						} else {
							frappe.msgprint({
								title: __("Warning"),
								indicator: "orange",
								message: r.message?.message || __("Backup completed with unknown status.")
							});
						}
					},
					error: function(r) {
						frappe.msgprint({
							title: __("Error"),
							indicator: "red",
							message: r.message || __("Backup failed. Please check the error log.")
						});
					}
				});
			}
		);
	}).addClass("btn-primary");

	page.add_inner_button(__("Set Number of Backups"), function () {
		frappe.set_route("Form", "System Settings").then(() => {
			cur_frm.scroll_to_field("backup_limit");
		});
	});

	page.add_inner_button(__("Download Files Backup"), function () {
		frappe.call({
			method: "frappe.desk.page.backups.backups.schedule_files_backup",
			args: { user_email: frappe.session.user_email },
		});
	});

	page.add_inner_button(__("Get Backup Encryption Key"), function () {
		if (frappe.user.has_role("System Manager")) {
			frappe.verify_password(function () {
				frappe.call({
					method: "frappe.utils.backups.get_backup_encryption_key",
					callback: function (r) {
						frappe.msgprint({
							title: __("Backup Encryption Key"),
							message: __(r.message),
							indicator: "blue",
						});
					},
				});
			});
		} else {
			frappe.msgprint({
				title: __("Error"),
				message: __("System Manager privileges required."),
				indicator: "red",
			});
		}
	});

	frappe.breadcrumbs.add("Setup");

	$(frappe.render_template("backups")).appendTo(page.body.addClass("no-border"));
};
