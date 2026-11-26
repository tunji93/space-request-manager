using ClinicSpace.Api.Models.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace ClinicSpace.Api.Data.Configurations;

public class BuildingConfiguration : IEntityTypeConfiguration<Building>
{
    public void Configure(EntityTypeBuilder<Building> builder)
    {
        builder.ToTable("Buildings");

        builder.HasKey(b => b.Id);

        builder.Property(b => b.Name)
            .IsRequired()
            .HasMaxLength(200);

        builder.HasIndex(b => new { b.SiteId, b.Name })
            .IsUnique();

        builder.HasOne(b => b.Site)
            .WithMany(s => s.Buildings)
            .HasForeignKey(b => b.SiteId)
            .OnDelete(DeleteBehavior.Restrict);
    }
}