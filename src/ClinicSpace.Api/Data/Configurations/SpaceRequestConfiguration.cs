using ClinicSpace.Api.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ClinicSpace.Api.Data.Configurations;

public class SpaceRequestConfiguration
    : IEntityTypeConfiguration<SpaceRequest>
{
    public void Configure(EntityTypeBuilder<SpaceRequest> builder)
    {
        builder.ToTable("SpaceRequests", table =>
        {
            table.HasCheckConstraint(
                "CK_SpaceRequests_BookingPeriod",
                "EndDateTime > StartDateTime");

            table.HasCheckConstraint(
                "CK_SpaceRequests_Status",
                "Status IN (0, 1, 2)");
        });

        builder.HasKey(r => r.Id);

        // Budget information
        builder.Property(r => r.CostCode)
            .IsRequired()
            .HasMaxLength(50);

        builder.Property(r => r.BudgetHolderName)
            .IsRequired()
            .HasMaxLength(150);

        builder.Property(r => r.BudgetHolderEmail)
            .IsRequired()
            .HasMaxLength(256);

        // Booking period
        builder.Property(r => r.StartDateTime)
            .IsRequired();

        builder.Property(r => r.EndDateTime)
            .IsRequired();

        // Clinical requirements
        builder.Property(r => r.RequiresSink)
            .IsRequired();

        builder.Property(r => r.RequiresClinicalCouch)
            .IsRequired();

        builder.Property(r => r.AdditionalRequirements)
            .HasMaxLength(2000);

        // Terms and conditions
        builder.Property(r => r.TermsAcceptedAt)
            .IsRequired();

        // Status
        builder.Property(r => r.Status)
            .HasConversion<int>()
            .IsRequired();

        // Audit information
        builder.Property(r => r.CreatedAt)
            .IsRequired();

        builder.Property(r => r.UpdatedAt)
            .IsRequired();

        // Requester relationship
        builder.HasOne(r => r.Requester)
            .WithMany(u => u.Requests)
            .HasForeignKey(r => r.RequesterId)
            .OnDelete(DeleteBehavior.Restrict);

        // Building relationship
        builder.HasOne(r => r.Building)
            .WithMany()
            .HasForeignKey(r => r.BuildingId)
            .OnDelete(DeleteBehavior.Restrict);

        // Administrator relationship
        builder.HasOne(r => r.ProcessedBy)
            .WithMany()
            .HasForeignKey(r => r.ProcessedById)
            .OnDelete(DeleteBehavior.Restrict);

        // Optimistic concurrency
        builder.Property(r => r.Version)
            .IsConcurrencyToken();

        // Indexes
        builder.HasIndex(r => new
        {
            r.RequesterId,
            r.CreatedAt
        });

        builder.HasIndex(r => new
        {
            r.Status,
            r.CreatedAt
        });

        builder.HasIndex(r => r.BuildingId);
    }
}